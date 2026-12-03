// Generates public/data/seed.json: the starting data of the fake API.
// Run with `pnpm seed`. The random numbers are seeded, so the output is always the same.
import { mkdirSync, writeFileSync } from 'node:fs'

let state = 20260101
function random() {
  // mulberry32
  state |= 0
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (min, max) => Math.floor(random() * (max - min + 1)) + min
const pick = (list) => list[Math.floor(random() * list.length)]

const USERS = [
  'maria_k', 'dev_alex', 'nurlan', 'sofia.codes', 'ivan_p', 'aigerim', 'tom_b', 'lena_dev',
  'ruslan', 'chloe_w', 'danial', 'pavel_s', 'yuki', 'amina', 'carlos_m', 'olga_t',
].map((name, index) => ({
  id: `u${index + 1}`,
  name,
  reputation: int(80, 2400),
  joinedDaysAgo: int(120, 900),
}))

// category -> [title, tags, difficulty]
const QUESTIONS = {
  React: [
    ['Why does useEffect run twice in development?', ['react', 'hooks'], 'beginner'],
    ['How do I stop a child component from re-rendering on every parent update?', ['react', 'performance'], 'intermediate'],
    ['useState does not update immediately after calling the setter', ['react', 'hooks', 'state'], 'beginner'],
    ['Best way to share state between sibling components without prop drilling?', ['react', 'context', 'state'], 'intermediate'],
    ['React Router: how to redirect after login and come back to the original page?', ['react', 'react-router', 'auth'], 'intermediate'],
    ['Controlled vs uncontrolled inputs: when should I use which?', ['react', 'forms'], 'beginner'],
    ['useCallback and useMemo: am I overusing them?', ['react', 'hooks', 'performance'], 'intermediate'],
    ['How to cancel a fetch request when a component unmounts?', ['react', 'fetch', 'hooks'], 'intermediate'],
    ['Why do I get "Cannot update a component while rendering a different component"?', ['react', 'state'], 'advanced'],
    ['How do I test a custom hook that uses context?', ['react', 'testing', 'hooks'], 'advanced'],
    ['Lazy loading routes with React.lazy shows a blank screen for a moment', ['react', 'react-router', 'performance'], 'intermediate'],
    ['Key warning when rendering a list: is using the index always bad?', ['react', 'lists'], 'beginner'],
  ],
  JavaScript: [
    ['What is the difference between == and === in practice?', ['javascript', 'basics'], 'beginner'],
    ['Why does my async function return a Promise instead of the value?', ['javascript', 'async'], 'beginner'],
    ['How do closures work inside a for loop with setTimeout?', ['javascript', 'closures'], 'intermediate'],
    ['Promise.all fails when one request fails. How do I keep the other results?', ['javascript', 'async', 'promises'], 'intermediate'],
    ['Deep copy of an object: structuredClone or JSON.parse(JSON.stringify())?', ['javascript', 'objects'], 'intermediate'],
    ['How does the event loop order microtasks and macrotasks?', ['javascript', 'async', 'event-loop'], 'advanced'],
    ['Why is `this` undefined inside my callback?', ['javascript', 'this'], 'beginner'],
    ['Debounce vs throttle: which one for a search box?', ['javascript', 'performance'], 'beginner'],
    ['How to remove duplicates from an array of objects by a property?', ['javascript', 'arrays'], 'beginner'],
    ['What is the difference between null and undefined?', ['javascript', 'basics'], 'beginner'],
    ['Optional chaining returns undefined, how do I provide a default value?', ['javascript', 'es2020'], 'beginner'],
    ['Why does sort() put 10 before 2?', ['javascript', 'arrays'], 'beginner'],
  ],
  TypeScript: [
    ['How do I type a function that returns different shapes based on an argument?', ['typescript', 'generics'], 'advanced'],
    ['Difference between interface and type alias?', ['typescript', 'types'], 'beginner'],
    ['Property does not exist on type "never" after a type guard', ['typescript', 'narrowing'], 'advanced'],
    ['How to type the useState setter when the initial value is null?', ['typescript', 'react', 'hooks'], 'intermediate'],
    ['What does the "as const" assertion actually do?', ['typescript', 'types'], 'intermediate'],
    ['Typing a generic API response wrapper', ['typescript', 'generics', 'api'], 'intermediate'],
    ['Object is possibly undefined with noUncheckedIndexedAccess', ['typescript', 'config'], 'intermediate'],
    ['How do I make some properties of a type optional?', ['typescript', 'utility-types'], 'beginner'],
    ['Why is Object.keys() not typed with the keys of my object?', ['typescript', 'objects'], 'intermediate'],
    ['Discriminated unions: how to get an exhaustive switch?', ['typescript', 'unions'], 'advanced'],
    ['Importing JSON files in TypeScript with Vite', ['typescript', 'vite', 'config'], 'beginner'],
    ['What is the difference between unknown and any?', ['typescript', 'types'], 'beginner'],
  ],
  CSS: [
    ['How do I center a div both vertically and horizontally?', ['css', 'flexbox', 'layout'], 'beginner'],
    ['Flexbox item overflows its container instead of shrinking', ['css', 'flexbox'], 'intermediate'],
    ['CSS grid: auto-fit vs auto-fill', ['css', 'grid', 'layout'], 'intermediate'],
    ['Why does position: sticky not work?', ['css', 'layout'], 'intermediate'],
    ['Mobile layout has a horizontal scrollbar, how do I find the cause?', ['css', 'responsive'], 'beginner'],
    ['How to build a dark mode with CSS variables only?', ['css', 'theming'], 'intermediate'],
    ['Margin collapsing: why is my margin ignored?', ['css', 'basics'], 'intermediate'],
    ['Make an image keep its aspect ratio inside a card', ['css', 'images'], 'beginner'],
    ['z-index not working on a positioned element', ['css', 'layout'], 'beginner'],
    ['100vh on mobile browsers is taller than the visible area', ['css', 'responsive', 'mobile'], 'intermediate'],
    ['Truncate text with ellipsis after two lines', ['css', 'text'], 'beginner'],
    ['Container queries vs media queries: when to switch?', ['css', 'responsive'], 'advanced'],
  ],
  'Node.js': [
    ['How to read environment variables safely in Node?', ['nodejs', 'config'], 'beginner'],
    ['Express: req.body is undefined in a POST handler', ['nodejs', 'express'], 'beginner'],
    ['What is the difference between require and import?', ['nodejs', 'modules'], 'intermediate'],
    ['How to handle errors in async Express middleware?', ['nodejs', 'express', 'async'], 'intermediate'],
    ['JWT authentication: where should I store the token?', ['nodejs', 'auth', 'security'], 'intermediate'],
    ['CORS error when the frontend calls my local API', ['nodejs', 'cors', 'express'], 'beginner'],
    ['Streaming a large file to the client without loading it into memory', ['nodejs', 'streams'], 'advanced'],
    ['How do I run tasks on a schedule in Node?', ['nodejs', 'cron'], 'intermediate'],
    ['Why does my server keep running after all requests are done?', ['nodejs', 'async'], 'advanced'],
    ['Rate limiting an API: in memory or in Redis?', ['nodejs', 'api', 'security'], 'advanced'],
    ['How to structure a Node project: routes, controllers, services?', ['nodejs', 'architecture'], 'intermediate'],
    ['npm install fails with ERESOLVE unable to resolve dependency tree', ['nodejs', 'npm'], 'beginner'],
  ],
  Databases: [
    ['What is the difference between INNER JOIN and LEFT JOIN?', ['sql', 'joins'], 'beginner'],
    ['How do I paginate results efficiently with a large table?', ['sql', 'performance', 'pagination'], 'advanced'],
    ['When should I add an index to a column?', ['sql', 'indexes', 'performance'], 'intermediate'],
    ['PostgreSQL: how to store and query JSON data?', ['postgresql', 'json'], 'intermediate'],
    ['One-to-many vs many-to-many: how to model likes on posts?', ['sql', 'schema-design'], 'intermediate'],
    ['MongoDB or PostgreSQL for a small blog?', ['mongodb', 'postgresql', 'architecture'], 'beginner'],
    ['Why is my GROUP BY query returning an error about non-aggregated columns?', ['sql', 'aggregation'], 'beginner'],
    ['How to avoid the N+1 query problem?', ['sql', 'orm', 'performance'], 'intermediate'],
    ['Firestore security rules: let users read only their own documents', ['firebase', 'firestore', 'security'], 'intermediate'],
    ['Soft delete or hard delete?', ['sql', 'schema-design'], 'beginner'],
    ['Transactions: when do I actually need one?', ['sql', 'transactions'], 'advanced'],
    ['Migrating a column type without downtime', ['postgresql', 'migrations'], 'advanced'],
  ],
  Git: [
    ['How do I undo the last commit but keep my changes?', ['git', 'basics'], 'beginner'],
    ['Merge vs rebase: which should I use for a feature branch?', ['git', 'branching'], 'intermediate'],
    ['I committed a .env file. How do I remove it from history?', ['git', 'security'], 'advanced'],
    ['How to resolve a merge conflict in package-lock.json?', ['git', 'merge-conflicts'], 'intermediate'],
    ['What does "detached HEAD" mean and how do I get out of it?', ['git', 'basics'], 'beginner'],
    ['Squash the last N commits into one', ['git', 'rebase'], 'intermediate'],
    ['git pull says "refusing to merge unrelated histories"', ['git', 'basics'], 'beginner'],
    ['Delete a remote branch and clean up local references', ['git', 'branching'], 'beginner'],
    ['How to find which commit introduced a bug?', ['git', 'debugging'], 'intermediate'],
    ['Cherry-pick a range of commits to another branch', ['git', 'branching'], 'intermediate'],
    ['Keep a fork up to date with the original repository', ['git', 'github'], 'beginner'],
    ['GitHub Actions workflow does not trigger on push', ['git', 'github-actions', 'ci'], 'intermediate'],
  ],
  DevOps: [
    ['Docker container exits immediately after starting', ['docker', 'debugging'], 'beginner'],
    ['Difference between CMD and ENTRYPOINT in a Dockerfile', ['docker'], 'intermediate'],
    ['How to reduce the size of a Docker image for a Node app?', ['docker', 'nodejs', 'performance'], 'intermediate'],
    ['Deploying a Vite app to GitHub Pages with a sub-path', ['github-pages', 'vite', 'deployment'], 'beginner'],
    ['Environment variables in CI: how to keep secrets out of the logs?', ['ci', 'security', 'github-actions'], 'intermediate'],
    ['Nginx returns 404 on page refresh for a single page app', ['nginx', 'deployment', 'react-router'], 'intermediate'],
    ['Zero-downtime deployment for a small app', ['deployment', 'architecture'], 'advanced'],
    ['What is the difference between a container and a virtual machine?', ['docker', 'basics'], 'beginner'],
    ['docker-compose: database is not ready when the app starts', ['docker', 'docker-compose'], 'intermediate'],
    ['HTTPS for a custom domain on a free hosting plan', ['deployment', 'security'], 'beginner'],
    ['How to cache dependencies in GitHub Actions?', ['github-actions', 'ci', 'performance'], 'intermediate'],
    ['Monitoring a small production app: where do I start?', ['monitoring', 'architecture'], 'advanced'],
  ],
  Python: [
    ['What is the difference between a list and a tuple?', ['python', 'basics'], 'beginner'],
    ['Why does my default mutable argument keep its value between calls?', ['python', 'functions'], 'intermediate'],
    ['How to read a large CSV file without running out of memory?', ['python', 'pandas', 'performance'], 'intermediate'],
    ['Virtual environments: venv, pipenv or poetry?', ['python', 'tooling'], 'beginner'],
    ['ModuleNotFoundError even though the package is installed', ['python', 'pip', 'debugging'], 'beginner'],
    ['How do decorators work in Python?', ['python', 'decorators'], 'intermediate'],
    ['asyncio: how to run many HTTP requests at the same time?', ['python', 'asyncio'], 'advanced'],
    ['List comprehension or map/filter?', ['python', 'basics'], 'beginner'],
    ['How to parse JSON with missing keys safely?', ['python', 'json'], 'beginner'],
    ['FastAPI vs Flask for a small REST API', ['python', 'api', 'architecture'], 'intermediate'],
    ['Why is my Python loop so slow compared to NumPy?', ['python', 'numpy', 'performance'], 'advanced'],
    ['What does if __name__ == "__main__" do?', ['python', 'basics'], 'beginner'],
  ],
  Testing: [
    ['What should I test in a React component?', ['testing', 'react'], 'beginner'],
    ['How to mock fetch in a unit test?', ['testing', 'javascript', 'mocking'], 'intermediate'],
    ['Unit tests vs integration tests: how many of each?', ['testing', 'architecture'], 'intermediate'],
    ['Jest test passes alone but fails when run with the others', ['testing', 'jest', 'debugging'], 'advanced'],
    ['How to test code that uses setTimeout?', ['testing', 'jest', 'javascript'], 'intermediate'],
    ['Testing Library: getBy vs findBy vs queryBy', ['testing', 'react'], 'beginner'],
    ['Is 100% code coverage a good goal?', ['testing', 'basics'], 'beginner'],
    ['End-to-end tests are flaky in CI, what can I do?', ['testing', 'ci', 'debugging'], 'advanced'],
    ['How to test a form with validation errors?', ['testing', 'react', 'forms'], 'intermediate'],
    ['Test-driven development: do I write all tests first?', ['testing', 'basics'], 'beginner'],
    ['Mocking Firebase auth in tests', ['testing', 'firebase', 'mocking'], 'advanced'],
    ['How to test an Express route without starting the server?', ['testing', 'nodejs', 'express'], 'intermediate'],
  ],
}

const BODY_INTRO = [
  'I am building a small project and ran into this problem.',
  'I have been stuck on this for a couple of hours.',
  'I read the documentation but I am still not sure how this works.',
  'This works on my machine, but I do not understand why.',
  'I am new to this and would like to understand the idea, not only get a fix.',
  'A teammate and I disagree about the right way to do this.',
]
const BODY_TRIED = [
  'I tried searching for similar questions, but the answers are old and use a different version.',
  'I tried a few things from blog posts, but each one only works in some cases.',
  'I added some console.log calls, but the output did not help me find the cause.',
  'I tried to simplify the code to a minimal example and the problem is still there.',
  'The official guide covers the basic case only, mine has a few extra requirements.',
]
const BODY_END = [
  'What is the recommended way to do this, and why?',
  'Is there a common pattern for this? Any pitfalls I should know about?',
  'What am I missing here? Thanks in advance.',
  'Which approach would you choose for a real project?',
  'Please explain it in simple words if possible.',
]

const ANSWER_OPENERS = [
  'Short answer:',
  'This is a common source of confusion.',
  'I ran into the same thing last year.',
  'The key idea is simple once you see it.',
  'You are very close.',
  'It depends on your use case, but here is what usually works.',
]
const ANSWER_MIDDLE = [
  'Start with the simplest version that works and measure before you optimise anything.',
  'Keep the logic in one place (a function or a hook) so it can be tested without the UI.',
  'Read the error message carefully: it usually names the exact line and the reason.',
  'Check the documentation for the version you use, because the default behaviour changed recently.',
  'Write a tiny example that reproduces the problem. Most of the time the cause becomes obvious.',
  'Avoid copying the same data into two places. Derive one value from the other instead.',
]
const ANSWER_CLOSERS = [
  'Hope this helps!',
  'Let me know if it still does not work and post the exact error.',
  'This is the approach I use in production.',
  'If you need more detail I can add a longer example.',
  'Good luck with the project.',
]

const questions = []
const answers = []
let questionId = 1
let answerId = 1

for (const [category, list] of Object.entries(QUESTIONS)) {
  for (const [title, tags, difficulty] of list) {
    const asker = pick(USERS)
    const daysAgo = int(1, 420)
    const body = `${pick(BODY_INTRO)}\n\n${pick(BODY_TRIED)}\n\n${pick(BODY_END)}`
    const answerCount = random() < 0.22 ? 0 : int(1, 4)
    const bounty = random() < 0.12 ? pick([10, 25, 50]) : 0

    const questionAnswers = []
    for (let i = 0; i < answerCount; i++) {
      const author = pick(USERS.filter((user) => user.id !== asker.id))
      const answerDays = Math.max(0, daysAgo - int(0, Math.min(daysAgo, 30)))
      questionAnswers.push({
        id: answerId++,
        questionId,
        authorId: author.id,
        body: `${pick(ANSWER_OPENERS)} ${pick(ANSWER_MIDDLE)} ${pick(ANSWER_CLOSERS)}`,
        votes: int(0, 40),
        accepted: false,
        createdDaysAgo: answerDays,
        updatedDaysAgo: answerDays,
      })
    }

    // about half of the answered questions have an accepted answer
    let acceptedAnswerId = null
    if (questionAnswers.length > 0 && random() < 0.5) {
      const best = [...questionAnswers].sort((a, b) => b.votes - a.votes)[0]
      best.accepted = true
      acceptedAnswerId = best.id
    }

    answers.push(...questionAnswers)
    questions.push({
      id: questionId++,
      title,
      body,
      tags,
      category,
      difficulty,
      authorId: asker.id,
      votes: int(0, 60),
      views: int(30, 9000),
      bounty,
      acceptedAnswerId,
      createdDaysAgo: daysAgo,
    })
  }
}

mkdirSync('public/data', { recursive: true })
writeFileSync(
  'public/data/seed.json',
  JSON.stringify({ version: 1, users: USERS, questions, answers }) + '\n',
)
console.log(`users: ${USERS.length}, questions: ${questions.length}, answers: ${answers.length}`)
