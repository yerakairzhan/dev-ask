import { BOUNTY_OPTIONS, CATEGORIES, DEFAULT_PAGE_SIZE, DIFFICULTIES } from '../constants'
import type {
  Database,
  Page,
  Question,
  QuestionInput,
  QuestionQuery,
  StoredQuestion,
} from '../types'
import { delay } from './delay'
import { ensureUser, getDb, markViewed, saveDb, userName } from './db'
import { ApiError } from './errors'
import { requireUser } from './session'

const AGE_DAYS: Record<string, number> = { day: 1, week: 7, month: 30, year: 365 }

// Adds the author name, the number of answers and the status to a stored question.
export function toQuestion(db: Database, question: StoredQuestion, counts: Map<number, number>): Question {
  const answerCount = counts.get(question.id) ?? 0
  return {
    ...question,
    authorName: userName(db, question.authorId),
    answerCount,
    status: question.acceptedAnswerId !== null ? 'solved' : answerCount > 0 ? 'answered' : 'unanswered',
  }
}

export function countAnswers(db: Database): Map<number, number> {
  const counts = new Map<number, number>()
  for (const answer of db.answers) {
    counts.set(answer.questionId, (counts.get(answer.questionId) ?? 0) + 1)
  }
  return counts
}

/**
 * GET /questions
 * Search, filters, sorting and pagination all run here, on the full data set, so the page only
 * receives the rows it shows.
 */
export async function listQuestions(
  query: QuestionQuery,
  signal?: AbortSignal,
): Promise<Page<Question>> {
  await delay(signal)
  const db = await getDb()
  signal?.throwIfAborted()

  const counts = countAnswers(db)
  const search = query.q.trim().toLowerCase()
  const minVotes = Number(query.minVotes) || 0
  const maxAgeMs = AGE_DAYS[query.age] ? AGE_DAYS[query.age]! * 86_400_000 : 0
  const now = Date.now()

  let list = db.questions.map((question) => toQuestion(db, question, counts))

  list = list.filter((question) => {
    if (search) {
      const text = `${question.title} ${question.body} ${question.tags.join(' ')}`.toLowerCase()
      if (!text.includes(search)) return false
    }
    if (query.tag && !question.tags.includes(query.tag)) return false
    if (query.category && question.category !== query.category) return false
    if (query.status && question.status !== query.status) return false
    if (query.difficulty && question.difficulty !== query.difficulty) return false
    if (minVotes && question.votes < minVotes) return false
    if (maxAgeMs && now - new Date(question.createdAt).getTime() > maxAgeMs) return false
    if (query.bounty === '1' && (question.bounty === 0 || question.status === 'solved')) return false
    if (query.author && question.authorId !== query.author) return false
    return true
  })

  const byDate = (a: Question, b: Question) => b.createdAt.localeCompare(a.createdAt)
  const sorters: Record<string, (a: Question, b: Question) => number> = {
    newest: byDate,
    oldest: (a, b) => -byDate(a, b),
    votes: (a, b) => b.votes - a.votes || byDate(a, b),
    views: (a, b) => b.views - a.views || byDate(a, b),
    answers: (a, b) => b.answerCount - a.answerCount || byDate(a, b),
    bounty: (a, b) => b.bounty - a.bounty || byDate(a, b),
  }
  list.sort(sorters[query.sort] ?? byDate)

  const pageSize = query.pageSize > 0 ? query.pageSize : DEFAULT_PAGE_SIZE
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
  const page = Math.min(Math.max(1, query.page), totalPages)
  const start = (page - 1) * pageSize

  return { items: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages }
}

/** GET /questions/:id. Also adds one view the first time a question is opened in a session. */
export async function getQuestion(id: number, signal?: AbortSignal): Promise<Question> {
  await delay(signal)
  const db = await getDb()
  signal?.throwIfAborted()

  const question = db.questions.find((item) => item.id === id)
  if (!Number.isInteger(id) || !question) throw new ApiError(404, 'This question does not exist.')

  // opening the details counts as a view (once per session)
  if (markViewed(id)) {
    question.views += 1
    saveDb(db)
  }
  return toQuestion(db, question, countAnswers(db))
}

/** GET /tags: all tags with the number of questions, most used first. */
export async function listTags(signal?: AbortSignal): Promise<{ tag: string; count: number }[]> {
  await delay(signal, 80, 200)
  const db = await getDb()
  const counts = new Map<string, number>()
  for (const question of db.questions) {
    for (const tag of question.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function validateQuestion(input: QuestionInput): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.title.trim().length < 10) errors.title = 'Title must be at least 10 characters.'
  if (input.title.trim().length > 150) errors.title = 'Title must be at most 150 characters.'
  if (input.body.trim().length < 20) errors.body = 'Describe the problem in at least 20 characters.'
  if (input.tags.length === 0) errors.tags = 'Add at least one tag.'
  if (input.tags.length > 5) errors.tags = 'Use at most 5 tags.'
  if (!CATEGORIES.includes(input.category)) errors.category = 'Choose a category.'
  if (!DIFFICULTIES.includes(input.difficulty)) errors.difficulty = 'Choose a difficulty.'
  if (!BOUNTY_OPTIONS.includes(input.bounty)) errors.bounty = 'Choose a bounty from the list.'
  return errors
}

/** POST /questions. A bounty is taken from the author's reputation right away. */
export async function createQuestion(input: QuestionInput): Promise<Question> {
  await delay()
  const user = await requireUser()
  const errors = validateQuestion(input)
  const firstError = Object.values(errors)[0]
  if (firstError) throw new ApiError(422, firstError)

  const db = await getDb()
  const author = ensureUser(db, user)
  if (input.bounty > author.reputation) {
    throw new ApiError(422, `You only have ${author.reputation} reputation, so the bounty is too high.`)
  }

  author.reputation -= input.bounty
  const question: StoredQuestion = {
    id: db.nextQuestionId++,
    title: input.title.trim(),
    body: input.body.trim(),
    tags: input.tags,
    category: input.category,
    difficulty: input.difficulty,
    authorId: user.uid,
    votes: 0,
    views: 0,
    bounty: input.bounty,
    acceptedAnswerId: null,
    createdAt: new Date().toISOString(),
  }
  db.questions.push(question)
  saveDb(db)
  return toQuestion(db, question, countAnswers(db))
}

/** DELETE /questions/:id. Only the author can delete. The answers go too, an unused bounty is returned. */
export async function deleteQuestion(id: number): Promise<void> {
  await delay()
  const user = await requireUser()
  const db = await getDb()

  const index = db.questions.findIndex((question) => question.id === id)
  const question = db.questions[index]
  if (!question) throw new ApiError(404, 'This question does not exist.')
  if (question.authorId !== user.uid) throw new ApiError(403, 'You can only delete your own questions.')

  if (question.acceptedAnswerId === null && question.bounty > 0) {
    ensureUser(db, user).reputation += question.bounty
  }
  db.questions.splice(index, 1)
  db.answers = db.answers.filter((answer) => answer.questionId !== id)
  saveDb(db)
}
