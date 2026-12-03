import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { FormField } from '../components/FormField'
import { Loading } from '../components/Message'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { user, loading, error, login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // the page the user wanted before being sent to the login
  const from = (location.state as { from?: string } | null)?.from ?? '/profile'

  if (loading) return <Loading text="Checking login..." />
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    const success = await login(email.trim(), password)
    setIsSubmitting(false)
    if (success) navigate(from, { replace: true })
  }

  async function handleGoogle() {
    setIsSubmitting(true)
    const success = await loginWithGoogle()
    setIsSubmitting(false)
    if (success) navigate(from, { replace: true })
  }

  return (
    <div className="auth-card">
      <h1>Log in</h1>

      <form className="form" onSubmit={handleSubmit}>
        <FormField label="Email">
          <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormField>
        <FormField label="Password">
          <input type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormField>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="divider">or</p>
      <button onClick={handleGoogle} disabled={isSubmitting} className="wide">
        Continue with Google
      </button>

      <p>
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </div>
  )
}
