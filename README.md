# DevAsk

A question and answer site for developers, in the spirit of Stack Overflow. You can ask questions, write
answers, vote, save questions for later, and earn reputation when your answers are accepted.

- **Live app:** https://yerakairzhan.github.io/dev-ask/
- **Repository:** https://github.com/yerakairzhan/dev-ask

Built with React 19, TypeScript, React Router 7, TanStack Query, Firebase Authentication and Vite.

## Theme and data

| Entity | Role | Notes |
| --- | --- | --- |
| **Questions** | primary entity | 120 seeded records. Search, 7 filters, 6 sort orders, pagination, details page with 11 fields |
| **Answers** | secondary entity, full CRUD | 227 seeded records. Create, read, update, delete (own answers only) |
| **Reputation / accepting an answer** | custom business feature | connects the two: accepting an answer closes the question and pays reputation + bounty |

Supporting data: users (with reputation), votes, bookmarks.

**The custom business feature.** The author of a question can offer a *bounty* (10, 25 or 50 reputation, taken
from their reputation when the question is published). Later they accept one answer. Then the question becomes
*solved*, the answer is marked as accepted, and the author of the answer receives **15 reputation + the bounty**.
The result is visible on the question, in the list (green "solved" counter), on the dashboard (solved %, open
bounty, top contributors) and on the profile (reputation). Other rules: only the question author can accept, you
cannot accept your own answer, a question can be accepted only once, accepted answers cannot be deleted, deleting a
question with an unused bounty returns the bounty.

## Setup

Requirements: Node.js 20.19+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in your Firebase values
pnpm dev                     # http://localhost:5173
```

Other scripts:

| Script | What it does |
| --- | --- |
| `pnpm build` | type check and production build into `dist/` |
| `pnpm preview` | serve the production build (the service worker only works here and when deployed) |
| `pnpm typecheck` | TypeScript check only |
| `pnpm seed` | regenerates `public/data/seed.json` (deterministic) |

### Environment variables

Vite only exposes variables that start with `VITE_`. All of them come from Firebase console, Project settings,
Your apps, Web app. `.env.local` is in `.gitignore`.

| Variable | Description |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | e.g. `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sender id |
| `VITE_FIREBASE_APP_ID` | web app id |

In the Firebase console enable **Email/Password** and **Google** under Authentication, Sign-in method, and add your
domain under Authentication, Settings, Authorized domains.

### Deployment

Every push to `main` builds the app with GitHub Actions (`.github/workflows/deploy.yml`) and publishes it to
GitHub Pages over HTTPS. The six `VITE_FIREBASE_*` values are stored as repository secrets. The app uses hash URLs
(`#/questions/5`), so refreshing any page works on GitHub Pages.

## Pages and routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home: search, latest questions, site numbers, popular tags | public |
| `/about` | About | public |
| `/login`, `/signup` | Login (email and Google), signup | public |
| `/questions` | **Items list**: search, filters, sorting, pagination | public |
| `/questions/:id` | **Item details**, answers, vote, accept, save | public (acting needs login) |
| `/questions/ask` | Ask a question (with bounty) | **login required** |
| `/dashboard` | Statistics and breakdowns | public |
| `/bookmarks` | Saved questions | public (guest: this device; user: account) |
| `/profile` | **Profile**: account info, reputation, activity, my questions | **login required** |
| `/profile/answers` | **Secondary entity management** (answers CRUD) | **login required** |
| `/offline` | Offline page with "Retry connection" | public |
| `*` | 404 page | public |

Routing uses nested routes with shared layouts (`RootLayout`, the `/questions` group, `ProfileLayout`), dynamic
routes (`:id`) and a custom Not Found page. 12 pages are lazy loaded with `React.lazy` and `Suspense`. Protected
routes redirect to `/login` and, after logging in, return to the page the user wanted.

## API documentation

There is no backend server. The API is a **fake API** in `src/api/`: every function returns a Promise, waits
150-400 ms (`delay.ts`) to simulate the network, honors `AbortSignal`, validates input and throws `ApiError` with
an HTTP-like `status` (401, 403, 404, 422). Search, filtering, sorting and pagination run **inside the API
functions on the full data set**. The pages never filter data on their own.

The "database" (`db.ts`) starts from `public/data/seed.json` (loaded with a real `fetch`, so the service worker can
cache it) and saves every change in `localStorage`, so changes survive a reload. `localStorage` is only touched in
`db.ts`. Who is calling is read from the Firebase session inside the API (`session.ts`), like a server reading a
token, so a user can only change and read their own private data.

### Data models (`src/types.ts`)

```ts
Question { id, title, body, tags[], category, difficulty: 'beginner'|'intermediate'|'advanced',
           authorId, authorName, votes, views, bounty, acceptedAnswerId|null,
           answerCount, status: 'unanswered'|'answered'|'solved', createdAt }
Answer   { id, questionId, questionTitle, authorId, authorName, body, votes, accepted, createdAt, updatedAt }
User     { id, name, reputation, joinedAt }                       // + questionCount, answerCount, acceptedCount
Page<T>  { items: T[], total, page, pageSize, totalPages }
```

### Questions (`questionsApi.ts`)

| Operation | Description |
| --- | --- |
| `GET /questions` `listQuestions(query)` | Query parameters: `q` (search in title, text, tags), `tag`, `category`, `status` (`unanswered`/`answered`/`solved`), `difficulty`, `minVotes`, `age` (`day`/`week`/`month`/`year`), `bounty=1` (open bounty only), `author`, `sort` (`newest`/`oldest`/`votes`/`views`/`answers`/`bounty`), `page`, `pageSize` (5, 10, 20, 50). Returns `Page<Question>` |
| `GET /questions/:id` `getQuestion(id)` | One question. 404 for an unknown id. Adds one view the first time the question is opened in a browser session (a refresh does not count again) |
| `GET /tags` `listTags()` | All tags with their question count |
| `POST /questions` `createQuestion(input)` | Needs login. Title 10-150 characters, details 20+, 1-5 tags, category, difficulty, bounty 0/10/25/50 (not more than your reputation) |
| `DELETE /questions/:id` `deleteQuestion(id)` | Author only. Deletes its answers, returns an unused bounty |

The same parameters are used in the URL of `/questions`, for example
`#/questions?category=React&status=solved&sort=votes&page=2&pageSize=20`.

### Answers (`answersApi.ts`): full CRUD

| Operation | Description |
| --- | --- |
| `GET /answers` `listAnswers(query)` | Parameters: `questionId`, `authorId`, `q`, `sort` (`newest`/`oldest`/`votes`), `page`, `pageSize`. For one question the accepted answer comes first |
| `POST /answers` `createAnswer({questionId, body})` | Needs login. Body 20-3000 characters |
| `PATCH /answers/:id` `updateAnswer(id, {body})` | Author only (403 otherwise) |
| `DELETE /answers/:id` `deleteAnswer(id)` | Author only. Accepted answers cannot be deleted (422) |

### Reputation (`reputationApi.ts`): the business feature

| Operation | Description |
| --- | --- |
| `POST /questions/:id/accept` `acceptAnswer(questionId, answerId)` | Question author only. Marks the answer as accepted, sets the question to *solved*, pays the answer author 15 + bounty reputation |
| `POST /votes` `toggleVote('question'\|'answer', id)` | Adds or removes your vote. The author gets +5 (question) or +10 (answer) reputation. You cannot vote for your own post |
| `GET /votes` `listMyVotes()` | Only the votes of the logged-in user |

### Other

| Operation | Description |
| --- | --- |
| `GET /me` `getMyProfile()` | Profile of the logged-in user: reputation, counts |
| `GET /stats?tag=` `getStats(tag)` | Dashboard numbers and breakdowns, calculated from the real data |
| `GET /bookmarks`, `POST /bookmarks/:questionId`, `GET /bookmarks/questions` | Saved questions of the current owner (`guest` or the user) |
| `POST /bookmarks/merge` | After login: moves guest bookmarks into the account |

## Caching strategy

**TanStack Query (in memory).** Query keys contain every parameter: `['questions', query]`, `['question', id]`,
`['answers', query]`, `['stats', tag]`, `['profile', uid]`, `['bookmark-ids', owner]`. Data is *fresh* for 1 minute
(`staleTime`), so going back to a list does not send a new request; unused entries are dropped after 10 minutes
(`gcTime`). While the next page loads, the previous page stays on screen (`keepPreviousData`).

**Invalidation.** After every mutation the entries it changes are marked stale and reload: creating, editing or
deleting an answer, accepting an answer, voting, creating or deleting a question (questions, answers, stats,
profile, tags), toggling a bookmark (bookmark lists). When the connection comes back, everything is invalidated.

**Stale and duplicate requests.** Each request gets an `AbortSignal`. When the search changes, the old request is
cancelled and the API stops with an `AbortError`, so an old response can never overwrite a newer one. The search
box is debounced (400 ms), and the same query key is never requested twice while it is fresh.

**Service worker (on disk).** See PWA below.

## PWA and offline support

- **Manifest** `public/manifest.json`: name, short name, `start_url`, `scope`, `display: standalone`, theme and
  background color, 192 and 512 icons plus a maskable icon. Linked in `index.html`.
- **Service worker** `public/sw.js` (written by hand) with `install`, `activate` and `fetch`. A Vite plugin adds the
  list of built files and a version hash after every build.
  - *install:* saves the app shell (html, all JS/CSS, icons, `offline.html`, the seed data) in `shell-<version>`.
  - *activate:* deletes caches from older versions and takes control of the open tabs.
  - *update:* a new version waits. The app shows "A new version is available" with an **Update now** button.
  - *runtime caching:* **cache-first** for static files (max 60), **network-first** for `data/*.json` (max 20,
    falls back to the saved copy after 5 seconds or when offline). Firebase and Google sign-in requests are never
    handled or stored.
- **Offline page** `/offline` (and `offline.html` as a last fallback) with **Retry connection**, which makes a real
  request instead of trusting `navigator.onLine`. The header shows an Online/Offline label, and a bar says
  "Showing saved data" when the service worker answered from the cache.
- Questions and answers live on the device, so pages visited before keep working offline, and changes made
  offline are saved.
- The service worker is registered only in the production build.

## State management and hooks

- **Global state (Context):** `AuthContext` (user, loading, error, signup/login/Google/logout, session persisted by
  Firebase `browserLocalPersistence`), `BookmarksContext` (saved questions, guest and user), `ToastContext`
  (feedback messages). Server data lives in TanStack Query; local UI state (form fields, open menu) stays in the
  components.
- **Custom hooks** (`src/hooks/`):
  - `useDebounce`: delays a changing value (search box).
  - `useQuestionFilters`: search, filters, sorting and paging in the URL with `useSearchParams` (`useMemo`,
    `useCallback`).
  - `useQuestions`, `useQuestion`, `useAnswers`, `useStats`, `useProfile`: data fetching with
    `{ data, loading, error, refetch }`.
  - `useQAActions`: business logic of answering, accepting, voting and deleting, with cache invalidation.
  - `useBookmarks`: saved questions for guests and users.
  - `useConnectivity`, `useUpdateAvailable`: online state and service worker updates.

## Authentication

Firebase Authentication with Email/Password and Google.

- **Signup:** valid email, password of at least 8 characters with a number and a special character, and password
  confirmation (`src/validation.ts`).
- **Login / logout**, persistent session (stays after refresh), loading state while Firebase restores the session,
  and readable error messages (`authService.ts`).
- The logged-in user is shown in the navigation bar and on the profile (email, UID, username, reputation).
- **Personalized data:** reputation, questions, answers, votes and bookmarks are stored per user id and are there
  again after logging out and in. Guests can save questions on their device; after login they are added to the
  account. The API takes the user from the session, so no page can read or change another user's private data.

## Features checklist

- Public HTTPS deployment, nested routes, shared layouts, dynamic routes, 404, 12 lazy loaded pages
- 120 questions, 227 answers, 16 users; list and details fetched separately; 11 detail fields
- API-level search with debounce, 7 filters, 6 sort orders, configurable page size, everything in the URL
- Full CRUD for answers with validation, loading, error and success feedback (toasts), persisted after reload
- Custom business feature: bounty and accepted answers with reputation
- Firebase auth, protected routes with return to the wanted page, profile, per-user persistent data
- Dashboard: 6 calculated statistics, 3 breakdowns, tag filter, every row links to the matching questions
- Installable PWA, service worker lifecycle with update button, two caching strategies, offline page, status
- Responsive from 320 px, hamburger menu, 44 px touch targets, portrait and landscape, accessible forms
  (labels, `aria-live`, `role="alert"`, skip link, focus styles)

## Project structure

```
src/
├── api/          fake API: questionsApi, answersApi, reputationApi, bookmarksApi, usersApi, db, session
├── services/     authService (Firebase), connectivity, serviceWorker
├── context/      AuthContext, BookmarksContext, ToastContext
├── hooks/        custom hooks
├── pages/        one file per page
├── components/   reusable UI (QuestionCard, AnswerItem, forms, filters, pagination, ...)
├── styles/       index.css
├── constants.ts  categories, filter options, reputation rules
├── types.ts      data models
└── validation.ts email and password rules
public/           manifest.json, sw.js, offline.html, icons/, data/seed.json
scripts/          generate-seed.mjs
```

## Known limits

- Questions and answers are stored in the browser (a fake API), so they are visible only on the device where they
  were written. Accounts and sessions are real (Firebase). The API layer is separated, so it can be replaced by a
  real backend or Firestore without changing the pages.
