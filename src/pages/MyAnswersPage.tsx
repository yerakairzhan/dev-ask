import { useState } from 'react'
import { getErrorMessage } from '../api/errors'
import { AnswerForm } from '../components/AnswerForm'
import { AnswerItem } from '../components/AnswerItem'
import { Loading, Message } from '../components/Message'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { ANSWER_SORT_OPTIONS } from '../constants'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAnswers, useQAActions } from '../hooks/useAnswers'
import { useDebounce } from '../hooks/useDebounce'
import { useMyVotes } from '../hooks/useProfile'
import { useQuestions } from '../hooks/useQuestions'

const OPEN_QUESTIONS = { q: '', tag: '', category: '', status: 'unanswered', difficulty: '', minVotes: '', age: '', bounty: '', author: '', sort: 'votes', page: 1, pageSize: 20 }

// Management page of the secondary entity (answers): create, read, update and delete.
export default function MyAnswersPage() {
  const { user } = useAuth()
  const uid = user ? user.uid : ''
  const toast = useToast()
  const actions = useQAActions()
  const votes = useMyVotes(uid)

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [questionId, setQuestionId] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const answers = useAnswers({ authorId: uid, q: debouncedSearch.trim(), sort, page, pageSize })
  const openQuestions = useQuestions(OPEN_QUESTIONS)

  async function handleCreate(body: string) {
    try {
      await actions.createAnswer.mutateAsync({ questionId: Number(questionId), body })
      toast('Your answer was posted.')
      setQuestionId('')
      setPage(1)
    } catch (error) {
      toast(getErrorMessage(error), 'error')
      throw error
    }
  }

  return (
    <div>
      <h1>My answers</h1>

      <section className="panel" aria-labelledby="new-answer">
        <h2 id="new-answer">Write an answer</h2>
        <p className="muted">Pick a question that has no answers yet.</p>
        <SelectField
          label="Question"
          value={questionId}
          options={[
            { value: '', label: openQuestions.loading ? 'Loading questions...' : 'Choose a question...' },
            ...(openQuestions.data?.items ?? []).map((question) => ({ value: String(question.id), label: question.title })),
          ]}
          onChange={setQuestionId}
        />
        {questionId && <AnswerForm submitLabel="Post answer" pending={actions.createAnswer.isPending} onSubmit={handleCreate} />}
      </section>

      <div className="toolbar">
        <label className="field search">
          <span className="field-label">Search my answers</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </label>
        <SelectField
          label="Sort by"
          value={sort}
          options={ANSWER_SORT_OPTIONS}
          onChange={(value) => {
            setSort(value)
            setPage(1)
          }}
        />
      </div>

      {answers.loading && <Loading text="Loading your answers..." />}
      {answers.error && (
        <Message kind="error" text={`Could not load your answers. ${answers.error}`}>
          <button onClick={() => answers.refetch()}>Try again</button>
        </Message>
      )}
      {answers.data?.total === 0 && (
        <Message text={debouncedSearch ? 'None of your answers match this search.' : 'You have not written any answers yet.'} />
      )}
      {answers.data?.items.map((answer) => (
        <AnswerItem key={answer.id} answer={answer} currentUid={uid} canAccept={false} voted={votes.answers.includes(answer.id)} showQuestion />
      ))}
      {answers.data && answers.data.total > 0 && (
        <Pagination
          page={answers.data.page}
          totalPages={answers.data.totalPages}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      )}
    </div>
  )
}
