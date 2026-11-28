import { AnimatePresence } from 'framer-motion'
import { MessageSquare } from 'lucide-react'
import type { Comment, User } from '@/api/types'
import { CommentItem } from '@/features/comments/comment-item'

interface CommentListProps {
  comments: Comment[]
  users: Map<string, User>
  currentUserId: string | null
  postAuthorId: string
  isDeleting?: boolean
  onDelete: (commentId: string) => void
}

export function CommentList({
  comments,
  users,
  currentUserId,
  postAuthorId,
  isDeleting,
  onDelete,
}: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-center">
        <MessageSquare className="size-6 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Пока никто не комментировал. Будьте первым.
        </p>
      </div>
    )
  }

  return (
    <ul className="-mx-3 divide-y divide-border/60">
      <AnimatePresence initial={false}>
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            author={users.get(comment.author_id)}
            canDelete={
              Boolean(currentUserId) &&
              (currentUserId === comment.author_id ||
                currentUserId === postAuthorId)
            }
            isDeleting={isDeleting}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </ul>
  )
}
