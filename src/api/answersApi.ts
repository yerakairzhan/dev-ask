import { DEFAULT_PAGE_SIZE } from '../constants'
import type { Answer, AnswerQuery, Database, Page, StoredAnswer } from '../types'
import { delay } from './delay'
import { ensureUser, getDb, saveDb, userName } from './db'
import { ApiError } from './errors'
import { requireUser } from './session'

function toAnswer(db: Database, answer: StoredAnswer): Answer {
  return {
    ...answer,
    authorName: userName(db, answer.authorId),
    questionTitle: db.questions.find((question) => question.id === answer.questionId)?.title ?? 'Deleted question',
  }
}

export function validateAnswerBody(body: string): string {
  const length = body.trim().length
  if (length < 20) return 'An answer must be at least 20 characters.'
  if (length > 3000) return 'An answer must be at most 3000 characters.'
  return ''
}

/**
 * GET /answers
 * Filter by question and/or author, search in the text, sort and paginate.
 * Answers of a question are returned with the accepted one first.
 */
export async function listAnswers(query: AnswerQuery, signal?: AbortSignal): Promise<Page<Answer>> {
  await delay(signal)
  const db = await getDb()
  signal?.throwIfAborted()

  const search = query.q.trim().toLowerCase()
  let list = db.answers.filter((answer) => {
    if (query.questionId !== undefined && answer.questionId !== query.questionId) return false
    if (query.authorId !== undefined && answer.authorId !== query.authorId) return false
    if (search && !answer.body.toLowerCase().includes(search)) return false
    return true
  })

  const byDate = (a: StoredAnswer, b: StoredAnswer) => b.createdAt.localeCompare(a.createdAt)
  const sorters: Record<string, (a: StoredAnswer, b: StoredAnswer) => number> = {
    newest: byDate,
    oldest: (a, b) => -byDate(a, b),
    votes: (a, b) => b.votes - a.votes || byDate(a, b),
  }
  const sorter = sorters[query.sort] ?? byDate
  list = [...list].sort(
    query.questionId !== undefined
      ? (a, b) => Number(b.accepted) - Number(a.accepted) || sorter(a, b)
      : sorter,
  )

  const pageSize = query.pageSize > 0 ? query.pageSize : DEFAULT_PAGE_SIZE
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
  const page = Math.min(Math.max(1, query.page), totalPages)
  const start = (page - 1) * pageSize

  return {
    items: list.slice(start, start + pageSize).map((answer) => toAnswer(db, answer)),
    total: list.length,
    page,
    pageSize,
    totalPages,
  }
}

/** POST /answers */
export async function createAnswer(input: { questionId: number; body: string }): Promise<Answer> {
  await delay()
  const user = await requireUser()
  const message = validateAnswerBody(input.body)
  if (message) throw new ApiError(422, message)

  const db = await getDb()
  if (!db.questions.some((question) => question.id === input.questionId)) {
    throw new ApiError(404, 'This question does not exist.')
  }
  ensureUser(db, user)

  const now = new Date().toISOString()
  const answer: StoredAnswer = {
    id: db.nextAnswerId++,
    questionId: input.questionId,
    authorId: user.uid,
    body: input.body.trim(),
    votes: 0,
    accepted: false,
    createdAt: now,
    updatedAt: now,
  }
  db.answers.push(answer)
  saveDb(db)
  return toAnswer(db, answer)
}

/** PATCH /answers/:id. Only the author can change an answer. */
export async function updateAnswer(id: number, input: { body: string }): Promise<Answer> {
  await delay()
  const user = await requireUser()
  const message = validateAnswerBody(input.body)
  if (message) throw new ApiError(422, message)

  const db = await getDb()
  const answer = db.answers.find((item) => item.id === id)
  if (!answer) throw new ApiError(404, 'This answer does not exist.')
  if (answer.authorId !== user.uid) throw new ApiError(403, 'You can only edit your own answers.')

  answer.body = input.body.trim()
  answer.updatedAt = new Date().toISOString()
  saveDb(db)
  return toAnswer(db, answer)
}

/** DELETE /answers/:id. Only the author can delete, and not an accepted answer. */
export async function deleteAnswer(id: number): Promise<void> {
  await delay()
  const user = await requireUser()
  const db = await getDb()

  const index = db.answers.findIndex((item) => item.id === id)
  const answer = db.answers[index]
  if (!answer) throw new ApiError(404, 'This answer does not exist.')
  if (answer.authorId !== user.uid) throw new ApiError(403, 'You can only delete your own answers.')
  if (answer.accepted) throw new ApiError(422, 'An accepted answer cannot be deleted.')

  db.answers.splice(index, 1)
  saveDb(db)
}
