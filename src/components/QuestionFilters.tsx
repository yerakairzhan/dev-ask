import { useEffect, useState } from 'react'
import { AGE_OPTIONS, CATEGORIES, DIFFICULTIES, MIN_VOTES_OPTIONS, QUESTION_SORT_OPTIONS, STATUS_OPTIONS } from '../constants'
import { useDebounce } from '../hooks/useDebounce'
import type { FilterName } from '../hooks/useQuestionFilters'
import { useTags } from '../hooks/useQuestions'
import type { QuestionQuery } from '../types'
import { SelectField } from './SelectField'

interface QuestionFiltersProps {
  query: QuestionQuery
  activeFilterCount: number
  onChange: (name: FilterName, value: string, options?: { replace?: boolean }) => void
  onReset: () => void
}

export function QuestionFilters({ query, activeFilterCount, onChange, onReset }: QuestionFiltersProps) {
  const tags = useTags()

  // The search box keeps its own text while typing. The URL (and so the request) only changes
  // after the user stops typing for 400 ms.
  const [text, setText] = useState(query.q)
  const debouncedText = useDebounce(text, 400)

  useEffect(() => {
    if (debouncedText !== query.q) onChange('q', debouncedText.trim(), { replace: true })
  }, [debouncedText])

  // Back/Forward or "Reset" change the URL: show the same text in the box.
  useEffect(() => {
    setText(query.q)
  }, [query.q])

  return (
    <section className="filters" aria-label="Search and filters">
      <label className="field search">
        <span className="field-label">Search</span>
        <input
          type="search"
          placeholder="Search title, text or tag..."
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>

      <div className="filter-grid">
        <SelectField
          label="Category"
          value={query.category}
          options={[{ value: '', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          onChange={(value) => onChange('category', value)}
        />
        <SelectField
          label="Tag"
          value={query.tag}
          options={[{ value: '', label: 'Any tag' }, ...tags.map(({ tag, count }) => ({ value: tag, label: `${tag} (${count})` }))]}
          onChange={(value) => onChange('tag', value)}
        />
        <SelectField label="Status" value={query.status} options={STATUS_OPTIONS} onChange={(value) => onChange('status', value)} />
        <SelectField
          label="Difficulty"
          value={query.difficulty}
          options={[{ value: '', label: 'Any difficulty' }, ...DIFFICULTIES.map((d) => ({ value: d, label: d }))]}
          onChange={(value) => onChange('difficulty', value)}
        />
        <SelectField label="Votes" value={query.minVotes} options={MIN_VOTES_OPTIONS} onChange={(value) => onChange('minVotes', value)} />
        <SelectField label="Asked" value={query.age} options={AGE_OPTIONS} onChange={(value) => onChange('age', value)} />
        <SelectField label="Sort by" value={query.sort} options={QUESTION_SORT_OPTIONS} onChange={(value) => onChange('sort', value === 'newest' ? '' : value)} />
        <div className="filter-actions">
          <label className="check">
            <input
              type="checkbox"
              checked={query.bounty === '1'}
              onChange={(event) => onChange('bounty', event.target.checked ? '1' : '')}
            />
            Open bounty only
          </label>
          <button onClick={onReset} disabled={activeFilterCount === 0 && !query.q && query.sort === 'newest'}>
            Reset
          </button>
        </div>
      </div>
    </section>
  )
}
