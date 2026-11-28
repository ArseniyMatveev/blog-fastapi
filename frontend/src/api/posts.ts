import { http } from '@/api/client'
import type {
  CreatePostInput,
  ListPostsParams,
  Post,
  UpdatePostInput,
} from '@/api/types'

export const postsApi = {
  list: async (params: ListPostsParams = {}): Promise<Post[]> => {
    const { data } = await http.get<Post[]>('/posts', { params })
    return data
  },

  get: async (id: string): Promise<Post> => {
    const { data } = await http.get<Post>(`/posts/${id}`)
    return data
  },

  create: async (payload: CreatePostInput): Promise<Post> => {
    const { data } = await http.post<Post>('/posts', payload)
    return data
  },

  update: async (id: string, payload: UpdatePostInput): Promise<Post> => {
    const { data } = await http.patch<Post>(`/posts/${id}`, payload)
    return data
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/posts/${id}`)
  },
}
