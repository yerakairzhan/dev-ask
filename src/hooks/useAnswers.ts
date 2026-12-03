import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createAnswer, deleteAnswer, listAnswers, updateAnswer } from '../api/answersApi'
import { acceptAnswer, toggleVote } from '../api/reputationApi'
import { createQuestion, deleteQuestion } from '../api/questionsApi'
import type { AnswerQuery } from '../types'

export function useAnswers(query: AnswerQuery, enabled = true) {
  const result = useQuery({
    queryKey: ['answers', query],
    queryFn: ({ signal }) => listAnswers(query, signal),
    placeholderData: keepPreviousData,
    enabled,
  })

  return {
    data: result.data,
    loading: result.isPending && enabled,
    error: result.error ? result.error.message : '',
    refetch: result.refetch,
  }
}

// All the actions that change questions and answers. After each one the cached data that it
// affects is marked as stale, so every screen shows the new numbers.
export function useQAActions() {
  const queryClient = useQueryClient()

  // reputation changes, so the profile and the dashboard are refreshed too
  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['questions'] })
    queryClient.invalidateQueries({ queryKey: ['question'] })
    queryClient.invalidateQueries({ queryKey: ['answers'] })
    queryClient.invalidateQueries({ queryKey: ['stats'] })
    queryClient.invalidateQueries({ queryKey: ['profile'] })
    queryClient.invalidateQueries({ queryKey: ['tags'] })
    queryClient.invalidateQueries({ queryKey: ['bookmarked-questions'] })
  }

  return {
    createAnswer: useMutation({ mutationFn: createAnswer, onSuccess: refreshAll }),
    updateAnswer: useMutation({
      mutationFn: ({ id, body }: { id: number; body: string }) => updateAnswer(id, { body }),
      onSuccess: refreshAll,
    }),
    deleteAnswer: useMutation({ mutationFn: deleteAnswer, onSuccess: refreshAll }),
    acceptAnswer: useMutation({
      mutationFn: ({ questionId, answerId }: { questionId: number; answerId: number }) =>
        acceptAnswer(questionId, answerId),
      onSuccess: refreshAll,
    }),
    vote: useMutation({
      mutationFn: ({ kind, id }: { kind: 'question' | 'answer'; id: number }) => toggleVote(kind, id),
      onSuccess: () => {
        refreshAll()
        queryClient.invalidateQueries({ queryKey: ['my-votes'] })
      },
    }),
    createQuestion: useMutation({ mutationFn: createQuestion, onSuccess: refreshAll }),
    deleteQuestion: useMutation({ mutationFn: deleteQuestion, onSuccess: refreshAll }),
  }
}
