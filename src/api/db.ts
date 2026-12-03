import { START_REPUTATION } from '../constants'
import { reportResponse } from '../services/connectivity'
import type { Database, SessionUser, StoredAnswer, StoredQuestion, StoredUser } from '../types'
import { displayName } from './session'

// The "database" of the fake API. It starts from public/data/seed.json (a real request, so the
// service worker can cache it) and every change is saved in localStorage. Only this file
// touches localStorage.

const STORAGE_KEY = 'devask:db:v1'
const SEED_VERSION = 1

interface SeedFile {
  version: number
  users: { id: string; name: string; reputation: number; joinedDaysAgo: number }[]
  questions: (Omit<StoredQuestion, 'createdAt'> & { createdDaysAgo: number })[]
  answers: (Omit<StoredAnswer, 'createdAt' | 'updatedAt'> & {
    createdDaysAgo: number
    updatedDaysAgo: number
  })[]
}

let dbPromise: Promise<Database> | null = null

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

function readStored(): Database | null {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    if (!text) return null
    const data = JSON.parse(text) as Database
    return data.seedVersion === SEED_VERSION ? data : null
  } catch {
    return null
  }
}

async function buildFromSeed(): Promise<Database> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/seed.json`)
  if (!response.ok) throw new Error('Could not load the starting data.')
  reportResponse(response)
  const seed = (await response.json()) as SeedFile

  const users: Record<string, StoredUser> = {}
  for (const user of seed.users) {
    users[user.id] = {
      id: user.id,
      name: user.name,
      reputation: user.reputation,
      joinedAt: daysAgo(user.joinedDaysAgo),
    }
  }

  return {
    seedVersion: SEED_VERSION,
    users,
    questions: seed.questions.map(({ createdDaysAgo, ...rest }) => ({
      ...rest,
      createdAt: daysAgo(createdDaysAgo),
    })),
    answers: seed.answers.map(({ createdDaysAgo, updatedDaysAgo, ...rest }) => ({
      ...rest,
      createdAt: daysAgo(createdDaysAgo),
      updatedAt: daysAgo(updatedDaysAgo),
    })),
    bookmarks: {},
    votes: {},
    nextQuestionId: Math.max(...seed.questions.map((question) => question.id)) + 1,
    nextAnswerId: Math.max(...seed.answers.map((answer) => answer.id)) + 1,
  }
}

export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const stored = readStored()
      if (stored) return stored
      const fresh = await buildFromSeed()
      saveDb(fresh)
      return fresh
    })().catch((error) => {
      dbPromise = null // try again on the next request
      throw error
    })
  }
  return dbPromise
}

export function saveDb(db: Database) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // storage is full or blocked: the data still works until the page is closed
  }
}

// Creates the user record the first time a logged-in user does something.
export function ensureUser(db: Database, user: SessionUser): StoredUser {
  let record = db.users[user.uid]
  if (!record) {
    record = {
      id: user.uid,
      name: displayName(user),
      reputation: START_REPUTATION,
      joinedAt: new Date().toISOString(),
    }
    db.users[user.uid] = record
  }
  return record
}

export function userName(db: Database, id: string): string {
  return db.users[id]?.name ?? 'deleted user'
}

// A question view is counted once per browser session, so a refresh does not add another view.
// The list of viewed ids lives in sessionStorage (it is cleared when the tab is closed).
const VIEWED_KEY = 'devask:viewed'

export function markViewed(questionId: number): boolean {
  try {
    const viewed: number[] = JSON.parse(sessionStorage.getItem(VIEWED_KEY) ?? '[]')
    if (viewed.includes(questionId)) return false
    sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed, questionId]))
    return true
  } catch {
    return false // storage blocked: do not count, to be safe
  }
}
