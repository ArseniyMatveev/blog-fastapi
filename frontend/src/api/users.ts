import { http } from '@/api/client'
import type {
  CreateUserInput,
  ListParams,
  UpdateUserInput,
  User,
} from '@/api/types'

export const usersApi = {
  list: async (params: ListParams = {}): Promise<User[]> => {
    const { data } = await http.get<User[]>('/users', { params })
    return data
  },

  get: async (id: string): Promise<User> => {
    const { data } = await http.get<User>(`/users/${id}`)
    return data
  },

  create: async (payload: CreateUserInput): Promise<User> => {
    const { data } = await http.post<User>('/users', payload)
    return data
  },

  update: async (id: string, payload: UpdateUserInput): Promise<User> => {
    const { data } = await http.patch<User>(`/users/${id}`, payload)
    return data
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/users/${id}`)
  },
}
