import { useState } from 'react'
import type { FormEvent } from 'react'
import { validateAnswerBody } from '../api/answersApi'
import { FormField } from './FormField'

interface AnswerFormProps {
  initialBody?: string
  submitLabel: string
  pending: boolean
  onSubmit: (body: string) => Promise<unknown>
  onCancel?: () => void
}

// Used to write a new answer and to edit an existing one.
export function AnswerForm({ initialBody = '', submitLabel, pending, onSubmit, onCancel }: AnswerFormProps) {
  const [body, setBody] = useState(initialBody)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = validateAnswerBody(body)
    setError(message)
    if (message) return

    try {
      await onSubmit(body)
      if (!initialBody) setBody('') // a new answer: clear the box after saving
    } catch {
      // the caller shows the error message
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <FormField label="Your answer" error={error} hint={`${body.trim().length}/3000 characters`}>
        <textarea rows={6} value={body} onChange={(event) => setBody(event.target.value)} />
      </FormField>
      <div className="form-buttons">
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={pending}>
            Cancel
          </button>
        )}
        <button type="submit" className="primary" disabled={pending}>
          {pending ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
