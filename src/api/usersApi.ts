import { CATEGORIES } from '../constants'
import type { Stats, UserProfile } from '../types'
import { delay } from './delay'
import { ensureUser, getDb } from './db'
import { ApiError } from './errors'
import { countAnswers, toQuestion } from './questionsApi'
import { requireUser } from './session'

/** GET /me: the profile of the logged-in user, with reputation and activity counts */
export async function getMyProfile(signal?: AbortSignal): Promise<UserProfile> {
  await delay(signal)
  const user = await requireUser()
  const db = await getDb()
  signal?.throwIfAborted()
  const record = ensureUser(db, user)
  if (!record) throw new ApiError(404, 'Profile not found.')

  const myAnswers = db.answers.filter((answer) => answer.authorId === user.uid)
  return {
    ...record,
    questionCount: db.questions.filter((question) => question.authorId === user.uid).length,
    answerCount: myAnswers.length,
    acceptedCount: myAnswers.filter((answer) => answer.accepted).length,
  }
}

/** GET /stats?tag=: numbers and breakdowns for the dashboard, calculated from the real data */
export async function getStats(tag: string, signal?: AbortSignal): Promise<Stats> {
  await delay(signal)
  const db = await getDb()
  signal?.throwIfAborted()

  const counts = countAnswers(db)
  const questions = db.questions
    .filter((question) => !tag || question.tags.includes(tag))
    .map((question) => toQuestion(db, question, counts))
  const ids = new Set(questions.map((question) => question.id))
  const answers = db.answers.filter((answer) => ids.has(answer.questionId))

  const countBy = (values: string[]) => {
    const map = new Map<string, number>()
    for (const value of values) map.set(value, (map.get(value) ?? 0) + 1)
    return map
  }
  const toList = (map: Map<string, number>, limit?: number) =>
    [...map.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, limit)

  const solved = questions.filter((question) => question.status === 'solved').length
  const byCategory = countBy(questions.map((question) => question.category))
  for (const category of CATEGORIES) if (!byCategory.has(category)) byCategory.set(category, 0)

  return {
    totalQuestions: questions.length,
    totalAnswers: answers.length,
    solvedPercent: questions.length === 0 ? 0 : Math.round((solved / questions.length) * 100),
    unansweredCount: questions.filter((question) => question.status === 'unanswered').length,
    averageVotes:
      questions.length === 0
        ? 0
        : Math.round((questions.reduce((sum, question) => sum + question.votes, 0) / questions.length) * 10) / 10,
    totalBounty: questions
      .filter((question) => question.status !== 'solved')
      .reduce((sum, question) => sum + question.bounty, 0),
    byCategory: toList(byCategory),
    byStatus: toList(countBy(questions.map((question) => question.status))),
    topTags: toList(countBy(questions.flatMap((question) => question.tags)), 8),
    topUsers: Object.values(db.users)
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, 5)
      .map((user) => ({ id: user.id, name: user.name, reputation: user.reputation })),
  }
}
