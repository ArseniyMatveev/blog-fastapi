import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { commentsApi } from '@/api/comments'
import { queryKeys } from '@/api/query-keys'
import type { Comment, CreateCommentInput } from '@/api/types'

export function useComments(postId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.comments.byPost(postId ?? ''),
    queryFn: () => commentsApi.listByPost(postId as string),
    enabled: Boolean(postId),
  })
}

export function useCreateComment(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCommentInput) => commentsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.comments.byPost(postId),
      })
    },
  })
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (commentId: string) => commentsApi.remove(commentId),
    onMutate: async (commentId) => {
      const key = queryKeys.comments.byPost(postId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Comment[]>(key)
      queryClient.setQueryData<Comment[]>(key, (current) =>
        (current ?? []).filter((comment) => comment.id !== commentId),
      )
      return { previous }
    },
    onError: (_error, _commentId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          queryKeys.comments.byPost(postId),
          context.previous,
        )
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.comments.byPost(postId),
      })
    },
  })
}
