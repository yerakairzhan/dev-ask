// Data models. The same shapes are documented in the README (API documentation).

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'
export type QuestionStatus = 'unanswered' | 'answered' | 'solved'

// What is stored in the database
export interface StoredUser {
  id: string // Firebase uid for real users, "u1".."u16" for the seeded ones
  name: string
  reputation: number
  joinedAt: string // ISO date
}

export interface StoredQuestion {
  id: number
  title: string
  body: string
  tags: string[]
  category: string
  difficulty: Difficulty
  authorId: string
  votes: number
  views: number
  bounty: number // reputation points the author offers for the accepted answer
  acceptedAnswerId: number | null
  createdAt: string
}

export interface StoredAnswer {
  id: number
  questionId: number
  authorId: string
  body: string
  votes: number
  accepted: boolean
  createdAt: string
  updatedAt: string
}

export interface Database {
  seedVersion: number
  users: Record<string, StoredUser>
  questions: StoredQuestion[]
  answers: StoredAnswer[]
  bookmarks: Record<string, number[]> // owner ("guest" or a uid) -> question ids
  votes: Record<string, { questions: number[]; answers: number[] }> // uid -> voted ids
  nextQuestionId: number
  nextAnswerId: number
}

// What the API returns (stored data plus values calculated for the screen)
export interface Question extends StoredQuestion {
  authorName: string
  answerCount: number
  status: QuestionStatus
}

export interface Answer extends StoredAnswer {
  authorName: string
  questionTitle: string
}

export interface UserProfile extends StoredUser {
  questionCount: number
  answerCount: number
  acceptedCount: number
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Query parameters of GET /questions. They are also the URL parameters of the list page.
export interface QuestionQuery {
  q: string
  tag: string
  category: string
  status: string
  difficulty: string
  minVotes: string
  age: string
  bounty: string // "1" = only questions with a bounty
  author: string
  sort: string
  page: number
  pageSize: number
}

export interface AnswerQuery {
  questionId?: number
  authorId?: string
  q: string
  sort: string
  page: number
  pageSize: number
}

export interface QuestionInput {
  title: string
  body: string
  tags: string[]
  category: string
  difficulty: Difficulty
  bounty: number
}

export interface Stats {
  totalQuestions: number
  totalAnswers: number
  solvedPercent: number
  unansweredCount: number
  averageVotes: number
  totalBounty: number
  byCategory: { label: string; count: number }[]
  byStatus: { label: string; count: number }[]
  topTags: { label: string; count: number }[]
  topUsers: { id: string; name: string; reputation: number }[]
}

export interface SessionUser {
  uid: string
  email: string | null
}
