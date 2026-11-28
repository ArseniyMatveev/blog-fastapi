import { Eye, EyeOff, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import type { Post } from '@/api/types'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  useDeletePost,
  useTogglePostPublished,
} from '@/features/posts/hooks'

interface PostActionsProps {
  post: Post
  onDeleted?: () => void
}

export function PostActions({ post, onDeleted }: PostActionsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const deletePost = useDeletePost()
  const togglePublished = useTogglePostPublished(post)

  const handleToggle = () => {
    togglePublished.mutate(!post.published, {
      onSuccess: () => {
        toast.success(
          post.published ? 'Пост снят с публикации' : 'Пост опубликован',
        )
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  const handleDelete = () => {
    deletePost.mutate(post.id, {
      onSuccess: () => {
        setConfirmOpen(false)
        toast.success('Пост удалён')
        onDeleted?.()
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Действия с постом"
            className="text-muted-foreground"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to={`/posts/${post.id}/edit`}>
              <Pencil />
              Редактировать
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={handleToggle}
            disabled={togglePublished.isPending}
          >
            {post.published ? <EyeOff /> : <Eye />}
            {post.published ? 'Снять с публикации' : 'Опубликовать'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault()
              setConfirmOpen(true)
            }}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Удалить пост?"
        description={`«${post.title}» и все комментарии к нему будут удалены безвозвратно.`}
        confirmLabel="Удалить"
        destructive
        loading={deletePost.isPending}
        onConfirm={handleDelete}
      />
    </>
  )
}
