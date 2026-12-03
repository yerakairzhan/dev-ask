import type { Question } from '../types'
import { delay } from './delay'
import { getDb, saveDb } from './db'
import { countAnswers, toQuestion } from './questionsApi'
import { getSessionUser } from './session'

// Bookmarks work for guests too: they are kept under the owner "guest". When a guest logs in
// the guest bookmarks are moved to the account (mergeGuestBookmarks). An owner can only read
// and change their own list, because the owner comes from the session, not from the caller.
const GUEST = 'guest'

async function currentOwner() {
  const user = await getSessionUser()
  return user ? user.uid : GUEST
}

/** GET /bookmarks: ids of the saved questions */
export async function listBookmarkIds(): Promise<number[]> {
  const db = await getDb()
  return db.bookmarks[await currentOwner()] ?? []
}

/** GET /bookmarks/questions: the saved questions, newest saved first */
export async function listBookmarkedQuestions(signal?: AbortSignal): Promise<Question[]> {
  await delay(signal)
  const db = await getDb()
  signal?.throwIfAborted()
  const ids = db.bookmarks[await currentOwner()] ?? []
  const counts = countAnswers(db)
  return [...ids]
    .reverse()
    .map((id) => db.questions.find((question) => question.id === id))
    .filter((question) => question !== undefined)
    .map((question) => toQuestion(db, question, counts))
}

/** POST /bookmarks/:questionId: adds the question, or removes it if it is saved already */
export async function toggleBookmark(questionId: number): Promise<number[]> {
  await delay(undefined, 60, 150)
  const db = await getDb()
  const owner = await currentOwner()
  const list = db.bookmarks[owner] ?? []
  db.bookmarks[owner] = list.includes(questionId)
    ? list.filter((id) => id !== questionId)
    : [...list, questionId]
  saveDb(db)
  return db.bookmarks[owner]
}

/** POST /bookmarks/merge: moves the guest bookmarks into the logged-in account */
export async function mergeGuestBookmarks(): Promise<number[]> {
  const user = await getSessionUser()
  const db = await getDb()
  if (!user) return db.bookmarks[GUEST] ?? []

  const guestList = db.bookmarks[GUEST] ?? []
  if (guestList.length > 0) {
    const own = db.bookmarks[user.uid] ?? []
    db.bookmarks[user.uid] = [...own, ...guestList.filter((id) => !own.includes(id))]
    delete db.bookmarks[GUEST]
    saveDb(db)
  }
  return db.bookmarks[user.uid] ?? []
}
