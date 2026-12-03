import { useState } from 'react'
import { Link } from 'react-router'
import { BarList } from '../components/BarList'
import { Loading, Message } from '../components/Message'
import { SelectField } from '../components/SelectField'
import { useStats } from '../hooks/useProfile'
import { useTags } from '../hooks/useQuestions'

export default function DashboardPage() {
  const [tag, setTag] = useState('')
  const tags = useTags()
  const { data, loading, error, refetch } = useStats(tag)

  // keeps the selected tag in the links, so "Python" on the dashboard opens Python questions
  const withTag = (params: string) => `/questions?${params}${tag ? `&tag=${encodeURIComponent(tag)}` : ''}`

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="toolbar">
        <SelectField
          label="Show numbers for tag"
          value={tag}
          options={[{ value: '', label: 'All tags' }, ...tags.map(({ tag: name, count }) => ({ value: name, label: `${name} (${count})` }))]}
          onChange={setTag}
        />
        <Link to={tag ? `/questions?tag=${encodeURIComponent(tag)}` : '/questions'}>See these questions →</Link>
      </div>

      {loading && <Loading text="Calculating statistics..." />}
      {error && (
        <Message kind="error" text={`Could not load the statistics. ${error}`}>
          <button onClick={() => refetch()}>Try again</button>
        </Message>
      )}

      {data && (
        <>
          <div className="stats">
            <div className="stat">
              <span className="stat-value">{data.totalQuestions}</span>
              <span className="muted">Questions</span>
            </div>
            <div className="stat">
              <span className="stat-value">{data.totalAnswers}</span>
              <span className="muted">Answers</span>
            </div>
            <div className="stat">
              <span className="stat-value">{data.solvedPercent}%</span>
              <span className="muted">Solved questions</span>
            </div>
            <div className="stat">
              <Link className="stat-value" to={withTag('status=unanswered')}>
                {data.unansweredCount}
              </Link>
              <span className="muted">Unanswered</span>
            </div>
            <div className="stat">
              <span className="stat-value">{data.averageVotes}</span>
              <span className="muted">Average votes</span>
            </div>
            <div className="stat">
              <Link className="stat-value" to={withTag('bounty=1&sort=bounty')}>
                {data.totalBounty}
              </Link>
              <span className="muted">Open bounty</span>
            </div>
          </div>

          {data.totalQuestions === 0 ? (
            <Message text="No questions have this tag." />
          ) : (
            <div className="columns">
              <section>
                <h2>Questions by category</h2>
                <BarList items={data.byCategory} linkFor={(label) => withTag(`category=${encodeURIComponent(label)}`)} />
              </section>
              <section>
                <h2>Questions by status</h2>
                <BarList items={data.byStatus} linkFor={(label) => withTag(`status=${label}`)} />
                <h2>Top tags</h2>
                <BarList items={data.topTags} linkFor={(label) => `/questions?tag=${encodeURIComponent(label)}`} />
              </section>
            </div>
          )}

          <h2>Top contributors</h2>
          <ol className="leaderboard">
            {data.topUsers.map((user) => (
              <li key={user.id}>
                <Link to={`/questions?author=${encodeURIComponent(user.id)}`}>{user.name}</Link>
                <span>{user.reputation} reputation</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
