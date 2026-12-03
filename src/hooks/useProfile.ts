import { useQuery } from '@tanstack/react-query'
import { listMyVotes } from '../api/reputationApi'
import { getMyProfile, getStats } from '../api/usersApi'

export function useProfile(uid: string | null) {
  const result = useQuery({
    queryKey: ['profile', uid],
    queryFn: ({ signal }) => getMyProfile(signal),
    enabled: uid !== null,
  })
  return { data: result.data, loading: result.isPending && uid !== null, error: result.error ? result.error.message : '' }
}

export function useMyVotes(uid: string | null) {
  const result = useQuery({
    queryKey: ['my-votes', uid],
    queryFn: () => listMyVotes(),
    enabled: uid !== null,
  })
  return result.data ?? { questions: [], answers: [] }
}

export function useStats(tag: string) {
  const result = useQuery({
    queryKey: ['stats', tag],
    queryFn: ({ signal }) => getStats(tag, signal),
  })
  return { data: result.data, loading: result.isPending, error: result.error ? result.error.message : '', refetch: result.refetch }
}
