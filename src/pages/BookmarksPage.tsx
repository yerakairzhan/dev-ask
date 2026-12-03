import { Link } from 'react-router'
import { Loading, Message } from '../components/Message'
import { QuestionCard } from '../components/QuestionCard'
import { useAuth } from '../context/AuthContext'
import { useBookmarks } from '../context/BookmarksContext'
import { useBookmarkedQuestions } from '../hooks/useQuestions'

export default function BookmarksPage() {
  const { user } = useAuth()
  const { owner } = useBookmarks()
  const { data, loading, error, refetch } = useBookmarkedQuestions(owner)

  return (
    <div>
      <h1>Saved questions</h1>
      {!user && (
        <p className="muted">
          These are saved on this device. <Link to="/login">Log in</Link> to keep them in your account.
        </p>
      )}

      {loading && <Loading text="Loading saved questions..." />}
      {error && (
        <Message kind="error" text={`Could not load saved questions. ${error}`}>
          <button onClick={() => refetch()}>Try again</button>
        </Message>
      )}
      {!loading && !error && data.length === 0 && (
        <Message text="Nothing saved yet. Use the Save button on a question to find it here later.">
          <Link className="button primary" to="/questions">
            Browse questions
          </Link>
        </Message>
      )}
      {data.map((question) => (
        <QuestionCard key={question.id} question={question} />
      ))}
    </div>
  )
}
