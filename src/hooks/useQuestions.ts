import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getQuestion, listQuestions, listTags } from '../api/questionsApi'
import { listBookmarkedQuestions } from '../api/bookmarksApi'
import type { QuestionQuery } from '../types'

// The query key contains every parameter, so each search has its own cache entry, and the same
// search is never requested twice while the entry is fresh.
export function useQuestions(query: QuestionQuery) {
  const result = useQuery({
    queryKey: ['questions', query],
    queryFn: ({ signal }) => listQuestions(query, signal), // the signal cancels outdated requests
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  })

  return {
    data: result.data,
    loading: result.isPending,
    updating: result.isFetching && !result.isPending,
    error: result.error ? result.error.message : '',
    refetch: result.refetch,
  }
}

export function useQuestion(id: number) {
  const queryClient = useQueryClient()
  const result = useQuery({
    queryKey: ['question', id],
    queryFn: async ({ signal }) => {
      const question = await getQuestion(id, signal)
      // the view count changed, so lists that were loaded before must reload when they are shown again
      queryClient.invalidateQueries({ queryKey: ['questions'], refetchType: 'none' })
      return question
    },
    retry: false, // a missing question will not appear by trying again
  })

  return {
    data: result.data,
    loading: result.isPending,
    error: result.error ? result.error.message : '',
    refetch: result.refetch,
  }
}

export function useTags() {
  const result = useQuery({
    queryKey: ['tags'],
    queryFn: ({ signal }) => listTags(signal),
    staleTime: 10 * 60 * 1000,
  })
  return result.data ?? []
}

export function useBookmarkedQuestions(owner: string) {
  const result = useQuery({
    queryKey: ['bookmarked-questions', owner],
    queryFn: ({ signal }) => listBookmarkedQuestions(signal),
  })

  return {
    data: result.data ?? [],
    loading: result.isPending,
    error: result.error ? result.error.message : '',
    refetch: result.refetch,
  }
}
