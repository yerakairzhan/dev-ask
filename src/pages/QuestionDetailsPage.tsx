import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/errors'
import { AnswerForm } from '../components/AnswerForm'
import { AnswerItem } from '../components/AnswerItem'
import { Loading, Message } from '../components/Message'
import { TagList } from '../components/TagList'
import { useAuth } from '../context/AuthContext'
import { useBookmarks } from '../context/BookmarksContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../format'
import { useAnswers, useQAActions } from '../hooks/useAnswers'
import { useConnectivity } from '../hooks/useConnectivity'
import { useMyVotes } from '../hooks/useProfile'
import { useQuestion } from '../hooks/useQuestions'
import NotFoundPage from './NotFoundPage'
import OfflinePage from './OfflinePage'

export default function QuestionDetailsPage() {
  const { id } = useParams()
  const questionId = Number(id)

  // /questions/abc or /questions/0 can never be a real question: no request is needed
  if (!Number.isInteger(questionId) || questionId < 1) return <NotFoundPage />

  // key: a new id starts with fresh state
  return <QuestionDetails key={id} questionId={questionId} />
}

function QuestionDetails({ questionId }: { questionId: number }) {
  const { user } = useAuth()
  const { online } = useConnectivity()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const { isBookmarked, toggle } = useBookmarks()
  const actions = useQAActions()
  const { data: question, loading, error, refetch } = useQuestion(questionId)
  const answers = useAnswers({ questionId, q: '', sort: 'votes', page: 1, pageSize: 50 })
  const votes = useMyVotes(user ? user.uid : null)

  if (loading) return <Loading text="Loading question..." />
  if (error && !online && !question) return <OfflinePage />
  if (error || !question) {
    if (error === 'This question does not exist.') {
      return (
        <Message kind="error" text={error}>
          <Link to="/questions">Back to all questions</Link>
        </Message>
      )
    }
    return (
      <Message kind="error" text={`Could not load the question. ${error}`}>
        <button onClick={() => refetch()}>Try again</button>
      </Message>
    )
  }

  const isOwner = user?.uid === question.authorId
  const canAccept = isOwner && question.status !== 'solved'
  const saved = isBookmarked(question.id)
  const hasVoted = votes.questions.includes(question.id)

  async function handleVote() {
    try {
      await actions.vote.mutateAsync({ kind: 'question', id: questionId })
    } catch (err) {
      toast(getErrorMessage(err), 'error')
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this question and all its answers? This cannot be undone.')) return
    try {
      await actions.deleteQuestion.mutateAsync(questionId)
      toast('Question deleted.')
      navigate('/questions')
    } catch (err) {
      toast(getErrorMessage(err), 'error')
    }
  }

  async function handleNewAnswer(body: string) {
    try {
      await actions.createAnswer.mutateAsync({ questionId, body })
      toast('Your answer was posted.')
    } catch (err) {
      toast(getErrorMessage(err), 'error')
      throw err
    }
  }

  return (
    <div>
      <div className="back-links">
        <button onClick={() => (location.key === 'default' ? navigate('/questions') : navigate(-1))}>← Back</button>
        <Link to="/questions">All questions</Link>
      </div>

      <article className="question">
        <h1>{question.title}</h1>

        <dl className="details">
          <dt>Question ID</dt>
          <dd>{question.id}</dd>
          <dt>Asked by</dt>
          <dd>{question.authorName}</dd>
          <dt>Asked on</dt>
          <dd>{formatDate(question.createdAt)}</dd>
          <dt>Category</dt>
          <dd>{question.category}</dd>
          <dt>Difficulty</dt>
          <dd>{question.difficulty}</dd>
          <dt>Status</dt>
          <dd>
            <span className={`badge badge-${question.status}`}>{question.status}</span>
          </dd>
          <dt>Votes</dt>
          <dd>{question.votes}</dd>
          <dt>Views</dt>
          <dd>{question.views}</dd>
          <dt>Answers</dt>
          <dd>{question.answerCount}</dd>
          <dt>Bounty</dt>
          <dd>{question.bounty > 0 ? `${question.bounty} reputation${question.status === 'solved' ? ' (paid)' : ''}` : 'none'}</dd>
          <dt>Tags</dt>
          <dd>
            <TagList tags={question.tags} />
          </dd>
        </dl>

        <div className="question-body">
          {question.body.split('\n\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="actions">
          <button aria-pressed={hasVoted} disabled={actions.vote.isPending} onClick={handleVote}>
            {hasVoted ? '▲ Voted' : '▲ Vote up'}
          </button>
          <button aria-pressed={saved} onClick={() => toggle(question.id)}>
            {saved ? 'Saved' : 'Save for later'}
          </button>
          {isOwner && (
            <button className="danger" onClick={handleDelete} disabled={actions.deleteQuestion.isPending}>
              Delete question
            </button>
          )}
        </div>
        {!user && <p className="muted">Log in to vote, answer or accept an answer. Saving works without an account.</p>}
      </article>

      <section aria-labelledby="answers-title">
        <h2 id="answers-title">
          {question.answerCount} {question.answerCount === 1 ? 'answer' : 'answers'}
        </h2>
        {canAccept && question.answerCount > 0 && (
          <p className="muted">You asked this question. Accepting an answer closes it and gives the author the reputation{question.bounty > 0 ? ` and your ${question.bounty} bounty` : ''}.</p>
        )}

        {answers.loading && <Loading text="Loading answers..." />}
        {answers.error && (
          <Message kind="error" text={`Could not load answers. ${answers.error}`}>
            <button onClick={() => answers.refetch()}>Try again</button>
          </Message>
        )}
        {answers.data && answers.data.total === 0 && <Message text="No answers yet. Be the first to help." />}
        {answers.data?.items.map((answer) => (
          <AnswerItem
            key={answer.id}
            answer={answer}
            currentUid={user ? user.uid : null}
            canAccept={canAccept}
            voted={votes.answers.includes(answer.id)}
          />
        ))}
      </section>

      <section aria-labelledby="write-title">
        <h2 id="write-title">Your answer</h2>
        {user ? (
          <AnswerForm submitLabel="Post answer" pending={actions.createAnswer.isPending} onSubmit={handleNewAnswer} />
        ) : (
          <Message text="You need an account to answer.">
            <Link className="button primary" to="/login" state={{ from: location.pathname }}>
              Log in
            </Link>
          </Message>
        )}
      </section>
    </div>
  )
}
