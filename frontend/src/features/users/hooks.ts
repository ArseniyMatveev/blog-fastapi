import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { usersApi } from '@/api/users'
import { queryKeys } from '@/api/query-keys'
import type { ListParams, UpdateUserInput, User } from '@/api/types'

const USERS_LIMIT = 500

export function useUsers(params: ListParams = { limit: USERS_LIMIT }) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => usersApi.list(params),
    staleTime: 30_000,
  })
}

export function useUser(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ''),
    queryFn: () => usersApi.get(id as string),
    enabled: Boolean(id),
    retry: false,
  })
}

export function useUserMap() {
  const query = useUsers()
  const map = useMemo(() => {
    const result = new Map<string, User>()
    for (const user of query.data ?? []) result.set(user.id, user)
    return result
  }, [query.data])

  return { ...query, map }
}

export function useUpdateUser(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateUserInput) => usersApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.users.detail(id), updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })
}
