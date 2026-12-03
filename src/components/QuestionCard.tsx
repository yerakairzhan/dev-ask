import { Link } from 'react-router'
import { useBookmarks } from '../context/BookmarksContext'
import { timeAgo } from '../format'
import type { Question } from '../types'
import { TagList } from './TagList'

export function QuestionCard({ question }: { question: Question }) {
  const { isBookmarked, toggle } = useBookmarks()
  const saved = isBookmarked(question.id)

  return (
    <article className="question-card">
      <div className="counts" aria-label="Question statistics">
        <div>
          <strong>{question.votes}</strong>
          <span>votes</span>
        </div>
        <div className={`answers answers-${question.status}`}>
          <strong>{question.answerCount}</strong>
          <span>{question.status === 'solved' ? 'solved' : 'answers'}</span>
        </div>
        <div>
          <strong>{question.views}</strong>
          <span>views</span>
        </div>
      </div>

      <div className="question-main">
        <h2>
          <Link to={`/questions/${question.id}`}>{question.title}</Link>
        </h2>
        <p className="excerpt">{question.body.split('\n')[0]}</p>
        <TagList tags={question.tags} />
        <div className="meta">
          <span className="badge">{question.category}</span>
          <span className={`badge badge-${question.difficulty}`}>{question.difficulty}</span>
          {question.bounty > 0 && question.status !== 'solved' && (
            <span className="badge badge-bounty">+{question.bounty} bounty</span>
          )}
          <span className="muted">
            asked {timeAgo(question.createdAt)} by {question.authorName}
          </span>
        </div>
      </div>

      <button
        className="icon-button"
        onClick={() => toggle(question.id)}
        aria-pressed={saved}
        aria-label={saved ? 'Remove from saved questions' : 'Save question'}
        title={saved ? 'Remove from saved' : 'Save for later'}
      >
        {saved ? 'Saved' : 'Save'}
      </button>
    </article>
  )
}
