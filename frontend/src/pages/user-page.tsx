import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Mail,
  Pencil,
  UserX,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ApiError, getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/hooks'
import { PostCard } from '@/features/posts/post-card'
import { PostGridSkeleton } from '@/features/posts/post-card-skeleton'
import { useAuthorPosts } from '@/features/posts/hooks'
import { useUser, useUserMap, useUpdateUser } from '@/features/users/hooks'
import {
  ProfileForm,
  type ProfileFormValues,
} from '@/features/users/profile-form'
import { useAuthStore } from '@/store/auth'
import { formatDate } from '@/lib/utils'

export function UserPage() {
  const { userId = '' } = useParams()
  const [editOpen, setEditOpen] = useState(false)
  const userQuery = useUser(userId)
  const postsQuery = useAuthorPosts(userId)
  const { map } = useUserMap()
  const currentUser = useCurrentUser()
  const setUser = useAuthStore((state) => state.setUser)
  const updateProfile = useUpdateUser(userId)

  if (userQuery.isLoading) {
    return (
      <div className="space-y-8">
        <Card className="flex items-center gap-4 p-6">
          <Skeleton className="size-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-52" />
          </div>
        </Card>
        <PostGridSkeleton count={3} />
      </div>
    )
  }

  if (userQuery.isError) {
    const isNotFound =
      userQuery.error instanceof ApiError && userQuery.error.status === 404
    return (
      <EmptyState
        icon={UserX}
        title={isNotFound ? 'Автор не найден' : 'Не удалось загрузить профиль'}
        description={
          isNotFound
            ? 'Возможно, профиль был удалён.'
            : getErrorMessage(userQuery.error)
        }
        action={
          <Button variant="outline" asChild>
            <Link to="/authors">Все авторы</Link>
          </Button>
        }
      />
    )
  }

  const user = userQuery.data
  if (!user) return null

  const isOwner = currentUser?.id === user.id
  const posts = postsQuery.data ?? []
  const visiblePosts = isOwner ? posts : posts.filter((post) => post.published)

  const handleUpdate = (values: ProfileFormValues) => {
    updateProfile.mutate(values, {
      onSuccess: (updated) => {
        if (isOwner) setUser(updated)
        toast.success('Профиль обновлён')
        setEditOpen(false)
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  return (
    <div className="space-y-8">
      <Button variant="ghost" size="sm" className="-ml-2" asChild>
        <Link to="/authors">
          <ArrowLeft />
          Все авторы
        </Link>
      </Button>

      <Card className="relative overflow-hidden p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-gradient-to-br from-violet-500/10 to-sky-500/10 blur-2xl"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user.username} size="xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-semibold tracking-tight">
                  {user.username}
                </h1>
                {isOwner ? (
                  <Badge variant="success">Это вы</Badge>
                ) : null}
              </div>
              <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  С нами с {formatDate(user.created_at, 'd MMMM yyyy')}
                </span>
              </div>
            </div>
          </div>
          {isOwner ? (
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil />
              Редактировать профиль
            </Button>
          ) : null}
        </div>
      </Card>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Посты автора</h2>
          <Badge variant="secondary">{visiblePosts.length}</Badge>
        </div>

        {postsQuery.isLoading ? (
          <PostGridSkeleton count={3} />
        ) : postsQuery.isError ? (
          <ErrorState
            message={getErrorMessage(postsQuery.error)}
            onRetry={() => void postsQuery.refetch()}
          />
        ) : visiblePosts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={
              isOwner ? 'У вас пока нет постов' : 'Нет опубликованных постов'
            }
            description={
              isOwner
                ? 'Создайте первый пост — черновики и публикации появятся здесь.'
                : 'Этот автор ещё не опубликовал ни одной заметки.'
            }
            action={
              isOwner ? (
                <Button asChild>
                  <Link to="/posts/new">Написать пост</Link>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                author={map.get(post.author_id) ?? user}
                canManage={isOwner}
                index={index}
              />
            ))}
          </div>
        )}
      </section>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Редактировать профиль</DialogTitle>
            <DialogDescription>
              Изменения применятся сразу после сохранения.
            </DialogDescription>
          </DialogHeader>
          <ProfileForm
            defaultValues={{ username: user.username, email: user.email }}
            isPending={updateProfile.isPending}
            onSubmit={handleUpdate}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
