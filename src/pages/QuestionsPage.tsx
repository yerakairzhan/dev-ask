import { Link } from 'react-router'
import { Loading, Message } from '../components/Message'
import { Pagination } from '../components/Pagination'
import { QuestionCard } from '../components/QuestionCard'
import { QuestionFilters } from '../components/QuestionFilters'
import { useConnectivity } from '../hooks/useConnectivity'
import { useQuestionFilters } from '../hooks/useQuestionFilters'
import { useQuestions } from '../hooks/useQuestions'
import OfflinePage from './OfflinePage'

export default function QuestionsPage() {
  const { query, setFilter, setPage, reset, activeFilterCount } = useQuestionFilters()
  const { data, loading, updating, error, refetch } = useQuestions(query)
  const { online } = useConnectivity()

  return (
    <div>
      <div className="page-head">
        <h1>Questions</h1>
        <Link className="button primary" to="/questions/ask">
          Ask a question
        </Link>
      </div>

      <QuestionFilters query={query} activeFilterCount={activeFilterCount} onChange={setFilter} onReset={reset} />

      {query.author && (
        <p className="muted">
          Showing the questions of one author. <button className="small" onClick={() => setFilter('author', '')}>Show all</button>
        </p>
      )}

      {loading && <Loading text="Loading questions..." />}

      {error && !online && !data && <OfflinePage />}
      {error && (online || data) && (
        <Message kind="error" text={`Could not load questions. ${error}`}>
          <button onClick={() => refetch()}>Try again</button>
        </Message>
      )}

      {data && (
        <>
          <p className="muted results-info" aria-live="polite">
            {data.total === 0
              ? 'No results'
              : `${(data.page - 1) * data.pageSize + 1}-${(data.page - 1) * data.pageSize + data.items.length} of ${data.total} questions`}
            {updating && ' · updating...'}
          </p>

          {data.total === 0 ? (
            <Message text="No questions match your search. Try other words or remove some filters.">
              <button onClick={reset}>Clear search and filters</button>
            </Message>
          ) : (
            <div className={updating ? 'list list-updating' : 'list'}>
              {data.items.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))}
            </div>
          )}

          {data.total > 0 && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={data.pageSize}
              onPageChange={setPage}
              onPageSizeChange={(size) => setFilter('pageSize', String(size))}
            />
          )}
        </>
      )}
    </div>
  )
}
