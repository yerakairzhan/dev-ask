import { useState } from 'react'
import { Link } from 'react-router'
import { getErrorMessage } from '../api/errors'
import { useToast } from '../context/ToastContext'
import { useQAActions } from '../hooks/useAnswers'
import { formatDate } from '../format'
import type { Answer } from '../types'
import { AnswerForm } from './AnswerForm'

interface AnswerItemProps {
  answer: Answer
  currentUid: string | null
  canAccept: boolean // the logged-in user asked the question and it is not solved yet
  voted: boolean
  showQuestion?: boolean // on the manager page every answer shows the question it belongs to
}

export function AnswerItem({ answer, currentUid, canAccept, voted, showQuestion }: AnswerItemProps) {
  const toast = useToast()
  const actions = useQAActions()
  const [editing, setEditing] = useState(false)
  const own = currentUid === answer.authorId

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action()
      toast(success)
      return true
    } catch (error) {
      toast(getErrorMessage(error), 'error')
      return false
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this answer? This cannot be undone.')) return
    await run(() => actions.deleteAnswer.mutateAsync(answer.id), 'Answer deleted.')
  }

  return (
    <article className={answer.accepted ? 'answer answer-accepted' : 'answer'}>
      <div className="answer-side">
        <button
          className="vote-button"
          aria-pressed={voted}
          aria-label={voted ? 'Remove your vote' : 'Vote for this answer'}
          disabled={actions.vote.isPending}
          onClick={() => run(() => actions.vote.mutateAsync({ kind: 'answer', id: answer.id }), voted ? 'Vote removed.' : 'Vote added.')}
        >
          ▲
        </button>
        <strong>{answer.votes}</strong>
        {answer.accepted && <span className="accepted-mark" title="Accepted answer">✓</span>}
      </div>

      <div className="answer-main">
        {showQuestion && (
          <p className="answer-question">
            On <Link to={`/questions/${answer.questionId}`}>{answer.questionTitle}</Link>
          </p>
        )}

        {editing ? (
          <AnswerForm
            initialBody={answer.body}
            submitLabel="Save changes"
            pending={actions.updateAnswer.isPending}
            onCancel={() => setEditing(false)}
            onSubmit={async (body) => {
              const ok = await run(() => actions.updateAnswer.mutateAsync({ id: answer.id, body }), 'Answer updated.')
              if (ok) setEditing(false)
              else throw new Error('failed')
            }}
          />
        ) : (
          <p className="answer-body">{answer.body}</p>
        )}

        <div className="meta">
          <span className="muted">
            {answer.authorName} · {formatDate(answer.createdAt)}
            {answer.updatedAt !== answer.createdAt && ' · edited'}
          </span>
          {answer.accepted && <span className="badge badge-solved">Accepted</span>}
          {canAccept && !answer.accepted && !own && (
            <button
              className="small"
              disabled={actions.acceptAnswer.isPending}
              onClick={() =>
                run(
                  () => actions.acceptAnswer.mutateAsync({ questionId: answer.questionId, answerId: answer.id }),
                  `Answer accepted. ${answer.authorName} received the reputation.`,
                )
              }
            >
              Accept answer
            </button>
          )}
          {own && !editing && (
            <>
              <button className="small" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="small danger" onClick={handleDelete} disabled={actions.deleteAnswer.isPending || answer.accepted} title={answer.accepted ? 'Accepted answers cannot be deleted' : undefined}>
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
