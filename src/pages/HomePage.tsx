import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Loading, Message } from '../components/Message'
import { QuestionCard } from '../components/QuestionCard'
import { TagList } from '../components/TagList'
import { useProfile, useStats } from '../hooks/useProfile'
import { useQuestions } from '../hooks/useQuestions'
import { useAuth } from '../context/AuthContext'

const LATEST = { q: '', tag: '', category: '', status: '', difficulty: '', minVotes: '', age: '', bounty: '', author: '', sort: 'newest', page: 1, pageSize: 5 }

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [text, setText] = useState('')
  const latest = useQuestions(LATEST)
  const stats = useStats('')
  const profile = useProfile(user ? user.uid : null)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(text.trim() ? `/questions?q=${encodeURIComponent(text.trim())}` : '/questions')
  }

  return (
    <div>
      <section className="hero">
        <h1>Ask. Answer. Learn.</h1>
        <p>
          DevAsk is a place for developers to ask questions, share answers and earn reputation.
          {profile.data && ` Welcome back, ${profile.data.name}: you have ${profile.data.reputation} reputation.`}
        </p>
        <form className="hero-search" onSubmit={handleSearch} role="search">
          <input type="search" aria-label="Search questions" placeholder="Search 120+ questions..." value={text} onChange={(event) => setText(event.target.value)} />
          <button type="submit" className="primary">
            Search
          </button>
        </form>
        <div className="home-links">
          <Link to="/questions/ask">Ask a question</Link>
          <Link to="/questions?status=unanswered">Help with unanswered questions</Link>
          <Link to="/dashboard">See the dashboard</Link>
        </div>
      </section>

      {stats.data && (
        <section className="stats" aria-label="Site statistics">
          <div className="stat">
            <span className="stat-value">{stats.data.totalQuestions}</span>
            <span className="muted">Questions</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.totalAnswers}</span>
            <span className="muted">Answers</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.solvedPercent}%</span>
            <span className="muted">Solved</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.data.totalBounty}</span>
            <span className="muted">Open bounty</span>
          </div>
        </section>
      )}

      <div className="page-head">
        <h2>Latest questions</h2>
        <Link to="/questions">All questions →</Link>
      </div>
      {latest.loading && <Loading text="Loading questions..." />}
      {latest.error && (
        <Message kind="error" text={`Could not load questions. ${latest.error}`}>
          <button onClick={() => latest.refetch()}>Try again</button>
        </Message>
      )}
      {latest.data?.items.map((question) => <QuestionCard key={question.id} question={question} />)}

      {stats.data && (
        <>
          <h2>Popular tags</h2>
          <TagList tags={stats.data.topTags.map((tag) => tag.label)} />
        </>
      )}
    </div>
  )
}
