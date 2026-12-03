import { Link, useNavigate } from 'react-router'
import { Loading, Message } from '../components/Message'
import { QuestionCard } from '../components/QuestionCard'
import { useAuth } from '../context/AuthContext'
import { useBookmarks } from '../context/BookmarksContext'
import { formatDate } from '../format'
import { useProfile } from '../hooks/useProfile'
import { useQuestions } from '../hooks/useQuestions'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { count } = useBookmarks()
  const uid = user ? user.uid : null
  const profile = useProfile(uid)
  const mine = useQuestions({ q: '', tag: '', category: '', status: '', difficulty: '', minVotes: '', age: '', bounty: '', author: uid ?? '', sort: 'newest', page: 1, pageSize: 5 })

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div>
      <h1>Profile</h1>

      {profile.loading && <Loading text="Loading profile..." />}
      {profile.error && <Message kind="error" text={`Could not load your profile. ${profile.error}`} />}

      <dl className="details">
        <dt>Email</dt>
        <dd>{user?.email}</dd>
        <dt>UID</dt>
        <dd className="mono">{user?.uid}</dd>
        {profile.data && (
          <>
            <dt>Username</dt>
            <dd>{profile.data.name}</dd>
            <dt>Reputation</dt>
            <dd>
              <strong>{profile.data.reputation}</strong>
            </dd>
            <dt>Member since</dt>
            <dd>{formatDate(profile.data.joinedAt)}</dd>
            <dt>Questions asked</dt>
            <dd>{profile.data.questionCount}</dd>
            <dt>Answers written</dt>
            <dd>
              {profile.data.answerCount} ({profile.data.acceptedCount} accepted)
            </dd>
          </>
        )}
        <dt>Saved questions</dt>
        <dd>
          <Link to="/bookmarks">{count}</Link>
        </dd>
      </dl>

      <div className="actions">
        <Link className="button" to="/profile/answers">
          Manage my answers
        </Link>
        <button onClick={handleLogout}>Log out</button>
      </div>

      <div className="page-head">
        <h2>Your questions</h2>
        {mine.data && mine.data.total > 5 && <Link to={`/questions?author=${encodeURIComponent(uid ?? '')}`}>All {mine.data.total} →</Link>}
      </div>
      {mine.loading && <Loading text="Loading your questions..." />}
      {mine.data?.total === 0 && (
        <Message text="You have not asked a question yet.">
          <Link className="button primary" to="/questions/ask">
            Ask your first question
          </Link>
        </Message>
      )}
      {mine.data?.items.map((question) => <QuestionCard key={question.id} question={question} />)}
    </div>
  )
}
