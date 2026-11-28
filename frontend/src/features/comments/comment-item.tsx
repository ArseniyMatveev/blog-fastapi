import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import type { Comment, User } from '@/api/types'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { formatRelativeDate } from '@/lib/utils'

interface CommentItemProps {
  comment: Comment
  author?: User
  canDelete: boolean
  isDeleting?: boolean
  onDelete: (commentId: string) => void
}

export function CommentItem({
  comment,
  author,
  canDelete,
  isDeleting,
  onDelete,
}: CommentItemProps) {
  const authorName = author?.username ?? 'Неизвестный автор'

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="group flex gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-border hover:bg-muted/30"
    >
      <Avatar name={authorName} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-sm font-medium">{authorName}</span>
            <time
              dateTime={comment.created_at}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {formatRelativeDate(comment.created_at)}
            </time>
          </div>
          {canDelete ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="size-7 text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
              onClick={() => onDelete(comment.id)}
              disabled={isDeleting}
              aria-label="Удалить комментарий"
            >
              <Trash2 className="size-3.5" />
            </Button>
          ) : null}
        </div>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
          {comment.text}
        </p>
      </div>
    </motion.li>
  )
}
