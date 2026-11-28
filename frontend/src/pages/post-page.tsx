import { ArrowLeft, CalendarDays, Clock, MessageSquare } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ApiError, getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { CommentForm } from '@/features/comments/comment-form'
import { CommentList } from '@/features/comments/comment-list'
import { useComments, useDeleteComment } from '@/features/comments/hooks'
import { useCurrentUser } from '@/features/auth/hooks'
import { PostActions } from '@/features/posts/post-actions'
import { usePost } from '@/features/posts/hooks'
import { useUserMap } from '@/features/users/hooks'
import { formatDate, readingTime } from '@/lib/utils'

function PostDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-4/5" />
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="space-y-3 pt-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}

export function PostPage() {
  const { postId = '' } = useParams()
  const navigate = useNavigate()
  const currentUser = useCurrentUser()
  const { map } = useUserMap()
  const postQuery = usePost(postId)
  const commentsQuery = useComments(postId)
  const deleteComment = useDeleteComment(postId)

  const handleDeleteComment = (commentId: string) => {
    deleteComment.mutate(commentId, {
      onSuccess: () => toast.success('Комментарий удалён'),
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  if (postQuery.isLoading) return <PostDetailSkeleton />

  if (postQuery.isError) {
    const isNotFound =
      postQuery.error instanceof ApiError && postQuery.error.status === 404

    if (isNotFound) {
      return (
        <EmptyState
          icon={MessageSquare}
          title="Пост не найден"
          description="Возможно, он был удалён или ссылка неверна."
          action={
            <Button asChild>
              <Link to="/">Вернуться в ленту</Link>
            </Button>
          }
        />
      )
    }

    return (
      <ErrorState
        message={getErrorMessage(postQuery.error)}
        onRetry={() => void postQuery.refetch()}
      />
    )
  }

  const post = postQuery.data
  if (!post) return null

  const author = map.get(post.author_id)
  const authorName = author?.username ?? 'Неизвестный автор'
  const isOwner = currentUser?.id === post.author_id
  const comments = commentsQuery.data ?? []

  return (
    <div className="mx-auto max-w-3xl">
      <Button variant="ghost" size="sm" className="-ml-2 mb-6" asChild>
        <Link to="/">
          <ArrowLeft />
          Все посты
        </Link>
      </Button>

      <article>
        <div className="flex flex-wrap items-center gap-2">
          {post.published ? (
            <Badge variant="success">Опубликовано</Badge>
          ) : (
            <Badge variant="muted">Черновик</Badge>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" />
            {readingTime(post.content)} мин чтения
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {post.title}
          </h1>
          {isOwner ? <PostActions post={post} onDeleted={() => navigate('/')} /> : null}
        </div>

        <div className="mt-5 flex items-center gap-3 border-b border-border pb-6">
          <Avatar name={authorName} size="md" />
          <div>
            <Link
              to={`/authors/${post.author_id}`}
              className="text-sm font-medium hover:underline"
            >
              {authorName}
            </Link>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3" />
              {formatDate(post.created_at, 'd MMMM yyyy, HH:mm')}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 text-[15px] leading-7 text-foreground/90">
          {post.content.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      <section className="mt-14 border-t border-border pt-8">
        <div className="mb-5 flex items-center gap-2">
          <h2 className="text-lg font-semibold tracking-tight">Комментарии</h2>
          {comments.length > 0 ? (
            <Badge variant="secondary">{comments.length}</Badge>
          ) : null}
        </div>

        <div className="mb-6">
          <CommentForm postId={post.id} />
        </div>

        {commentsQuery.isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : commentsQuery.isError ? (
          <ErrorState
            title="Не удалось загрузить комментарии"
            message={getErrorMessage(commentsQuery.error)}
            onRetry={() => void commentsQuery.refetch()}
          />
        ) : (
          <CommentList
            comments={comments}
            users={map}
            currentUserId={currentUser?.id ?? null}
            postAuthorId={post.author_id}
            isDeleting={deleteComment.isPending}
            onDelete={handleDeleteComment}
          />
        )}
      </section>
    </div>
  )
}
