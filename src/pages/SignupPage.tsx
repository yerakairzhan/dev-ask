import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { FormField } from '../components/FormField'
import { Loading } from '../components/Message'
import { useAuth } from '../context/AuthContext'
import { validateEmail, validatePassword } from '../validation'

interface Errors {
  email?: string
  password?: string
  confirm?: string
}

export default function SignupPage() {
  const { user, loading, error, signup } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (loading) return <Loading text="Checking login..." />
  if (user) return <Navigate to="/profile" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const next: Errors = {}
    const emailError = validateEmail(email)
    const passwordError = validatePassword(password)
    if (emailError) next.email = emailError
    if (passwordError) next.password = passwordError
    if (confirm !== password) next.confirm = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setIsSubmitting(true)
    const success = await signup(email.trim(), password)
    setIsSubmitting(false)
    if (success) navigate('/profile')
  }

  return (
    <div className="auth-card">
      <h1>Create an account</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Email" error={errors.email}>
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormField>
        <FormField label="Password" error={errors.password} hint="At least 8 characters, a number and a special character.">
          <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormField>
        <FormField label="Confirm password" error={errors.confirm}>
          <input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        </FormField>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}
