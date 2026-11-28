import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { authApi } from '@/api/auth'
import { queryKeys } from '@/api/query-keys'
import type { LoginInput, RegisterInput, User } from '@/api/types'
import { useAuthStore } from '@/store/auth'

interface AuthResult {
  token: string
  user: User
}

export function useMe() {
  const token = useAuthStore((state) => state.token)
  const setUser = useAuthStore((state) => state.setUser)

  const query = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => authApi.me(),
    enabled: Boolean(token),
    retry: false,
    staleTime: 60_000,
  })

  useEffect(() => {
    if (query.data) setUser(query.data)
  }, [query.data, setUser])

  return query
}

export function useCurrentUser() {
  return useAuthStore((state) => state.user)
}

export function useIsAuthenticated() {
  return useAuthStore((state) => Boolean(state.token))
}

export function useLogin() {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: async (input: LoginInput): Promise<AuthResult> => {
      const token = await authApi.login(input)
      const user = await authApi.me(token.access_token)
      return { token: token.access_token, user }
    },
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      queryClient.setQueryData(queryKeys.auth.me, user)
    },
  })
}

export function useRegister() {
  const queryClient = useQueryClient()
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: async (input: RegisterInput): Promise<AuthResult> => {
      await authApi.register(input)
      const token = await authApi.login({
        username: input.username,
        password: input.password,
      })
      const user = await authApi.me(token.access_token)
      return { token: token.access_token, user }
    },
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      queryClient.setQueryData(queryKeys.auth.me, user)
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })
}

export function useLogout() {
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return () => {
    clearAuth()
    queryClient.clear()
    toast.success('Вы вышли из аккаунта')
    navigate('/')
  }
}
