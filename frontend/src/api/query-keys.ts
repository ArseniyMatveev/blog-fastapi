import type { ListPostsParams, ListParams } from '@/api/types'

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  users: {
    all: ['users'] as const,
    list: (params: ListParams = {}) => ['users', 'list', params] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
  },
  posts: {
    all: ['posts'] as const,
    list: (params: ListPostsParams = {}) => ['posts', 'list', params] as const,
    infinite: (params: Omit<ListPostsParams, 'offset'> = {}) =>
      ['posts', 'infinite', params] as const,
    detail: (id: string) => ['posts', 'detail', id] as const,
    byAuthor: (authorId: string) => ['posts', 'author', authorId] as const,
  },
  comments: {
    all: ['comments'] as const,
    byPost: (postId: string) => ['comments', 'post', postId] as const,
  },
}
