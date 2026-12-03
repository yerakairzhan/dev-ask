import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { validateQuestion } from '../api/questionsApi'
import { getErrorMessage } from '../api/errors'
import { FormField } from '../components/FormField'
import { BOUNTY_OPTIONS, CATEGORIES, DIFFICULTIES } from '../constants'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQAActions } from '../hooks/useAnswers'
import { useProfile } from '../hooks/useProfile'
import type { Difficulty } from '../types'

export default function AskQuestionPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const actions = useQAActions()
  const profile = useProfile(user ? user.uid : null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState('')
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner')
  const [bounty, setBounty] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState('')

  // "React, hooks ," -> ["react", "hooks"]
  const tagList = [...new Set(tags.split(',').map((tag) => tag.trim().toLowerCase()).filter(Boolean))]
  const reputation = profile.data?.reputation

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = { title, body, tags: tagList, category, difficulty, bounty }
    const found = validateQuestion(input)
    setErrors(found)
    setSubmitError('')
    if (Object.keys(found).length > 0) return

    try {
      const question = await actions.createQuestion.mutateAsync(input)
      toast('Your question was published.')
      navigate(`/questions/${question.id}`)
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    }
  }

  return (
    <div className="narrow">
      <h1>Ask a question</h1>
      <p className="muted">Be specific. Say what you tried and what you expected to happen.</p>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Title" error={errors.title} hint="At least 10 characters.">
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={150} />
        </FormField>

        <FormField label="Details" error={errors.body}>
          <textarea rows={8} value={body} onChange={(event) => setBody(event.target.value)} />
        </FormField>

        <FormField label="Tags (separated by commas, up to 5)" error={errors.tags}>
          <input placeholder="e.g. react, hooks" value={tags} onChange={(event) => setTags(event.target.value)} />
        </FormField>

        <div className="form-row">
          <FormField label="Category" error={errors.category}>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">Choose...</option>
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Difficulty" error={errors.difficulty}>
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
              {DIFFICULTIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Bounty"
            error={errors.bounty}
            hint={reputation !== undefined ? `You have ${reputation} reputation. It is paid to the accepted answer.` : undefined}
          >
            <select value={bounty} onChange={(event) => setBounty(Number(event.target.value))}>
              {BOUNTY_OPTIONS.map((item) => (
                <option key={item} value={item} disabled={reputation !== undefined && item > reputation}>
                  {item === 0 ? 'No bounty' : `${item} reputation`}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {submitError && (
          <p className="error" role="alert">
            Could not publish the question. {submitError}
          </p>
        )}

        <div className="form-buttons">
          <button type="submit" className="primary" disabled={actions.createQuestion.isPending}>
            {actions.createQuestion.isPending ? 'Publishing...' : 'Publish question'}
          </button>
        </div>
      </form>
    </div>
  )
}
