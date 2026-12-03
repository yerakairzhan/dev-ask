import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from '../constants'
import type { QuestionQuery } from '../types'

export type FilterName = 'q' | 'tag' | 'category' | 'status' | 'difficulty' | 'minVotes' | 'age' | 'bounty' | 'author' | 'sort'

// Reads the search, filters, sorting and paging of the questions list from the URL, and
// changes them in the URL. The URL is the only place where these values live, so refresh,
// Back/Forward and shared links all keep the same results.
export function useQuestionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = useMemo<QuestionQuery>(() => {
    const page = Number(searchParams.get('page'))
    const pageSize = Number(searchParams.get('pageSize'))
    return {
      q: searchParams.get('q') ?? '',
      tag: searchParams.get('tag') ?? '',
      category: searchParams.get('category') ?? '',
      status: searchParams.get('status') ?? '',
      difficulty: searchParams.get('difficulty') ?? '',
      minVotes: searchParams.get('minVotes') ?? '',
      age: searchParams.get('age') ?? '',
      bounty: searchParams.get('bounty') ?? '',
      author: searchParams.get('author') ?? '',
      sort: searchParams.get('sort') ?? 'newest',
      page: Number.isInteger(page) && page > 0 ? page : 1,
      pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    }
  }, [searchParams])

  // Changing a filter goes back to page 1. Empty values are removed from the URL.
  const setFilter = useCallback(
    (name: FilterName | 'pageSize', value: string, options?: { replace?: boolean }) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (value === '') next.delete(name)
          else next.set(name, value)
          next.delete('page')
          return next
        },
        { replace: options?.replace ?? false },
      )
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current)
        next.set('page', String(page))
        return next
      })
      window.scrollTo(0, 0)
    },
    [setSearchParams],
  )

  const reset = useCallback(() => setSearchParams({}), [setSearchParams])

  const activeFilterCount = useMemo(
    () =>
      [query.tag, query.category, query.status, query.difficulty, query.minVotes, query.age, query.bounty, query.author].filter(
        Boolean,
      ).length,
    [query],
  )

  return { query, setFilter, setPage, reset, activeFilterCount }
}
