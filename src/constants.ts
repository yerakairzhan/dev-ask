export const CATEGORIES = [
  'React',
  'JavaScript',
  'TypeScript',
  'CSS',
  'Node.js',
  'Databases',
  'Git',
  'DevOps',
  'Python',
  'Testing',
]

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced']

export const STATUS_OPTIONS = [
  { value: '', label: 'Any status' },
  { value: 'unanswered', label: 'Unanswered' },
  { value: 'answered', label: 'Answered' },
  { value: 'solved', label: 'Solved' },
]

export const AGE_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: 'day', label: 'Last 24 hours' },
  { value: 'week', label: 'Last week' },
  { value: 'month', label: 'Last month' },
  { value: 'year', label: 'Last year' },
]

export const MIN_VOTES_OPTIONS = [
  { value: '', label: 'Any votes' },
  { value: '5', label: '5+ votes' },
  { value: '10', label: '10+ votes' },
  { value: '25', label: '25+ votes' },
  { value: '50', label: '50+ votes' },
]

export const QUESTION_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'votes', label: 'Most votes' },
  { value: 'views', label: 'Most views' },
  { value: 'answers', label: 'Most answers' },
  { value: 'bounty', label: 'Biggest bounty' },
]

export const ANSWER_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'votes', label: 'Most votes' },
]

export const PAGE_SIZES = [5, 10, 20, 50]
export const DEFAULT_PAGE_SIZE = 10

export const BOUNTY_OPTIONS = [0, 10, 25, 50]

// Reputation rules
export const START_REPUTATION = 50
export const REP_QUESTION_VOTE = 5
export const REP_ANSWER_VOTE = 10
export const REP_ACCEPTED = 15
