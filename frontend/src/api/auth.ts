import { ApiError, http } from '@/api/client'
import type { LoginInput, RegisterInput, Token, User } from '@/api/types'

export const authApi = {
  register: async (payload: RegisterInput): Promise<User> => {
    const { data } = await http.post<User>('/auth/register', payload)
    return data
  },

  login: async (input: LoginInput): Promise<Token> => {
    const body = new URLSearchParams({
      username: input.username,
      password: input.password,
    })

    try {
      const { data } = await http.post<Token>('/auth/login', body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      return data
    } catch (error) {
      // Backend returns 404 with a verbose detail for bad credentials.
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 404)
      ) {
        throw new ApiError('Неверное имя пользователя или пароль', 401)
      }
      throw error
    }
  },

  me: async (token?: string): Promise<User> => {
    const { data } = await http.get<User>(
      '/users/me',
      token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    )
    return data
  },
}
