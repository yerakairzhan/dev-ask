import { REP_ACCEPTED, REP_ANSWER_VOTE, REP_QUESTION_VOTE } from '../constants'
import type { Answer, Question } from '../types'
import { delay } from './delay'
import { ensureUser, getDb, saveDb, userName } from './db'
import { ApiError } from './errors'
import { countAnswers, toQuestion } from './questionsApi'
import { requireUser } from './session'

export interface AcceptResult {
  question: Question
  answer: Answer
  reputationAwarded: number // what the author of the answer received (accepted + bounty)
}

/**
 * POST /questions/:id/accept   { answerId }
 * The custom business operation that connects questions and answers.
 * The author of the question accepts one answer. Then:
 *  - the question becomes "solved" and the answer is marked as accepted,
 *  - the author of the answer receives reputation (+15) and the bounty of the question,
 *  - an accepted question cannot be changed again.
 */
export async function acceptAnswer(questionId: number, answerId: number): Promise<AcceptResult> {
  await delay()
  const user = await requireUser()
  const db = await getDb()

  const question = db.questions.find((item) => item.id === questionId)
  const answer = db.answers.find((item) => item.id === answerId)
  if (!question || !answer || answer.questionId !== questionId) {
    throw new ApiError(404, 'This answer does not exist.')
  }
  if (question.authorId !== user.uid) throw new ApiError(403, 'Only the author of the question can accept an answer.')
  if (question.acceptedAnswerId !== null) throw new ApiError(422, 'This question already has an accepted answer.')
  if (answer.authorId === user.uid) throw new ApiError(422, 'You cannot accept your own answer.')

  const answerAuthor = db.users[answer.authorId]
  const awarded = REP_ACCEPTED + question.bounty
  if (answerAuthor) answerAuthor.reputation += awarded

  answer.accepted = true
  question.acceptedAnswerId = answer.id
  saveDb(db)

  return {
    question: toQuestion(db, question, countAnswers(db)),
    answer: { ...answer, authorName: userName(db, answer.authorId), questionTitle: question.title },
    reputationAwarded: awarded,
  }
}

/**
 * POST /votes   { kind: "question" | "answer", id }
 * Toggles the vote of the logged-in user. The author receives or loses reputation.
 */
export async function toggleVote(kind: 'question' | 'answer', id: number): Promise<{ votes: number; voted: boolean }> {
  await delay(undefined, 80, 200)
  const user = await requireUser()
  const db = await getDb()
  ensureUser(db, user)

  const target = kind === 'question' ? db.questions.find((item) => item.id === id) : db.answers.find((item) => item.id === id)
  if (!target) throw new ApiError(404, 'Nothing to vote on.')
  if (target.authorId === user.uid) throw new ApiError(422, 'You cannot vote for your own post.')

  const mine = (db.votes[user.uid] ??= { questions: [], answers: [] })
  const list = kind === 'question' ? mine.questions : mine.answers
  const points = kind === 'question' ? REP_QUESTION_VOTE : REP_ANSWER_VOTE
  const author = db.users[target.authorId]

  const index = list.indexOf(id)
  const voted = index === -1
  if (voted) {
    list.push(id)
    target.votes += 1
    if (author) author.reputation += points
  } else {
    list.splice(index, 1)
    target.votes -= 1
    if (author) author.reputation -= points
  }
  saveDb(db)
  return { votes: target.votes, voted }
}

/** GET /votes: what the logged-in user has voted for. Other users' votes are never returned. */
export async function listMyVotes(): Promise<{ questions: number[]; answers: number[] }> {
  const user = await requireUser()
  const db = await getDb()
  return db.votes[user.uid] ?? { questions: [], answers: [] }
}
