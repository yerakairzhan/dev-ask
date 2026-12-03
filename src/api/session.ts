import { auth } from '../firebase'
import { ApiError } from './errors'
import type { SessionUser } from '../types'

// The API checks who is calling by itself (like a server reading a token), so a page can only
// work with the data of the logged-in user.
let testUser: SessionUser | null | undefined

// Used only to test the API from the browser console.
export function __setSessionUserForTests(user: SessionUser | null | undefined) {
  testUser = user
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (testUser !== undefined) return testUser
  await auth.authStateReady() // wait until Firebase has restored the saved session
  const user = auth.currentUser
  return user ? { uid: user.uid, email: user.email } : null
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) throw new ApiError(401, 'Please log in to do this.')
  return user
}

export function displayName(user: SessionUser): string {
  return user.email ? user.email.split('@')[0]! : 'user'
}
