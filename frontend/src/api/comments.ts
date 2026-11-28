import { http } from '@/api/client'
import type { Comment, CreateCommentInput } from '@/api/types'

export const commentsApi = {
  listByPost: async (postId: string): Promise<Comment[]> => {
    const { data } = await http.get<Comment[]>(`/posts/${postId}/comments`)
    return data
  },

  create: async (payload: CreateCommentInput): Promise<Comment> => {
    const { data } = await http.post<Comment>('/comments', payload)
    return data
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/comments/${id}`)
  },
}
