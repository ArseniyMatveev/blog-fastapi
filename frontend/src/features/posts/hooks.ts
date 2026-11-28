import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { postsApi } from '@/api/posts'
import { queryKeys } from '@/api/query-keys'
import type {
  CreatePostInput,
  Post,
  UpdatePostInput,
} from '@/api/types'

export const POSTS_PAGE_SIZE = 9

interface FeedFilters {
  published?: boolean
  authorId?: string
}

export function useInfinitePosts(filters: FeedFilters = {}) {
  const params = {
    published: filters.published,
    author_id: filters.authorId,
  }

  return useInfiniteQuery({
    queryKey: queryKeys.posts.infinite(params),
    queryFn: ({ pageParam }) =>
      postsApi.list({ ...params, offset: pageParam, limit: POSTS_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < POSTS_PAGE_SIZE
        ? undefined
        : allPages.length * POSTS_PAGE_SIZE,
  })
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.posts.detail(id ?? ''),
    queryFn: () => postsApi.get(id as string),
    enabled: Boolean(id),
    retry: false,
  })
}

export function useAuthorPosts(authorId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.posts.byAuthor(authorId ?? ''),
    queryFn: () =>
      postsApi.list({ author_id: authorId, limit: 500, offset: 0 }),
    enabled: Boolean(authorId),
  })
}

export function useCreatePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePostInput) => postsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}

export function useUpdatePost(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdatePostInput) => postsApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.posts.detail(id), updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}

export function useDeletePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => postsApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.posts.detail(id) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}

export function useTogglePostPublished(post: Post) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (published: boolean) =>
      postsApi.update(post.id, { published }),
    onMutate: async (published) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.posts.detail(post.id),
      })
      const previous = queryClient.getQueryData<Post>(
        queryKeys.posts.detail(post.id),
      )
      if (previous) {
        queryClient.setQueryData(queryKeys.posts.detail(post.id), {
          ...previous,
          published,
        })
      }
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          queryKeys.posts.detail(post.id),
          context.previous,
        )
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.posts.detail(post.id),
      })
    },
  })
}
