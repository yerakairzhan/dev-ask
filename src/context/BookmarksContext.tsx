import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listBookmarkIds, mergeGuestBookmarks, toggleBookmark } from '../api/bookmarksApi'
import { useAuth } from './AuthContext'

interface BookmarksContextValue {
  owner: string // "guest" or the uid: whose list this is
  count: number
  isBookmarked: (questionId: number) => boolean
  toggle: (questionId: number) => void
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null)

// Shared state of the saved questions. Guests keep their list on this device. When they log
// in, the list is added to their account, and it is there again after the next login.
export function BookmarksProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const queryClient = useQueryClient()
  const owner = user ? user.uid : 'guest'

  const { data: ids = [] } = useQuery({
    queryKey: ['bookmark-ids', owner],
    queryFn: listBookmarkIds,
    enabled: !loading,
  })

  const refreshLists = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['bookmark-ids'] })
    queryClient.invalidateQueries({ queryKey: ['bookmarked-questions'] })
  }, [queryClient])

  // after a login, move the guest bookmarks into the account
  useEffect(() => {
    if (!user) return
    mergeGuestBookmarks().then(refreshLists)
  }, [user, refreshLists])

  const { mutate } = useMutation({
    mutationFn: toggleBookmark,
    onMutate: async (questionId) => {
      // update the button at once, then confirm with the server answer
      await queryClient.cancelQueries({ queryKey: ['bookmark-ids', owner] })
      const before = queryClient.getQueryData<number[]>(['bookmark-ids', owner]) ?? []
      queryClient.setQueryData(
        ['bookmark-ids', owner],
        before.includes(questionId) ? before.filter((id) => id !== questionId) : [...before, questionId],
      )
      return { before }
    },
    onError: (_error, _id, context) => queryClient.setQueryData(['bookmark-ids', owner], context?.before),
    onSettled: refreshLists,
  })

  const value = useMemo<BookmarksContextValue>(
    () => ({
      owner,
      count: ids.length,
      isBookmarked: (questionId) => ids.includes(questionId),
      toggle: (questionId) => mutate(questionId),
    }),
    [owner, ids, mutate],
  )

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>
}

// Business-logic hook for saved questions.
export function useBookmarks() {
  const context = useContext(BookmarksContext)
  if (!context) throw new Error('useBookmarks must be used inside <BookmarksProvider>')
  return context
}
