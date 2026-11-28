import { ArrowLeft, FileQuestion, PenLine, ShieldAlert } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ApiError, getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { PageLoader } from '@/components/ui/spinner'
import { useCurrentUser } from '@/features/auth/hooks'
import { PostForm, type PostFormValues } from '@/features/posts/post-form'
import { useCreatePost, usePost, useUpdatePost } from '@/features/posts/hooks'

export function PostEditorPage() {
  const { postId } = useParams()
  const isEdit = Boolean(postId)
  const navigate = useNavigate()
  const currentUser = useCurrentUser()

  const postQuery = usePost(postId)
  const createPost = useCreatePost()
  const updatePost = useUpdatePost(postId ?? '')

  if (!currentUser) return <PageLoader label="Загрузка профиля…" />

  if (isEdit && postQuery.isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (isEdit && postQuery.isError) {
    const isNotFound =
      postQuery.error instanceof ApiError && postQuery.error.status === 404
    return (
      <EmptyState
        icon={FileQuestion}
        title={isNotFound ? 'Пост не найден' : 'Не удалось загрузить пост'}
        description={
          isNotFound
            ? 'Возможно, пост уже удалён.'
            : getErrorMessage(postQuery.error)
        }
        action={
          <Button variant="outline" asChild>
            <Link to="/">В ленту</Link>
          </Button>
        }
      />
    )
  }

  const post = postQuery.data

  if (isEdit && post && post.author_id !== currentUser.id) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Это пост другого автора"
        description="Вы можете редактировать только свои публикации."
        action={
          <Button variant="outline" asChild>
            <Link to={`/posts/${post.id}`}>Открыть пост</Link>
          </Button>
        }
      />
    )
  }

  const defaultValues: Partial<PostFormValues> | undefined = post
    ? {
        title: post.title,
        content: post.content,
        published: post.published,
      }
    : undefined

  const handleSubmit = (values: PostFormValues) => {
    if (isEdit && post) {
      updatePost.mutate(values, {
        onSuccess: (updated) => {
          toast.success('Пост обновлён')
          navigate(`/posts/${updated.id}`)
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      })
      return
    }

    createPost.mutate(
      { ...values, author_id: currentUser.id },
      {
        onSuccess: (created) => {
          toast.success(
            created.published ? 'Пост опубликован' : 'Черновик сохранён',
          )
          navigate(`/posts/${created.id}`)
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  const isPending = isEdit ? updatePost.isPending : createPost.isPending
  const backTo = post ? `/posts/${post.id}` : '/'

  return (
    <div className="mx-auto max-w-2xl">
      <Button variant="ghost" size="sm" className="-ml-2 mb-6" asChild>
        <Link to={backTo}>
          <ArrowLeft />
          {post ? 'К посту' : 'В ленту'}
        </Link>
      </Button>

      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <PenLine className="size-4" />
        <span className="inline-flex items-center gap-1.5">
          Автор:
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Avatar name={currentUser.username} size="xs" />
            {currentUser.username}
          </span>
        </span>
      </div>

      <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">
        {isEdit ? 'Редактирование поста' : 'Новый пост'}
      </h1>

      <PostForm
        defaultValues={defaultValues}
        submitLabel={isEdit ? 'Сохранить изменения' : 'Создать пост'}
        isPending={isPending}
        onSubmit={handleSubmit}
        onCancel={() => navigate(backTo)}
      />
    </div>
  )
}
