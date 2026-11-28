import { zodResolver } from '@hookform/resolvers/zod'
import { LogIn, Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { getErrorMessage } from '@/api/client'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field-error'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth/hooks'
import { useCreateComment } from '@/features/comments/hooks'

const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Напишите комментарий')
    .max(500, 'Максимум 500 символов'),
})

type CommentFormValues = z.infer<typeof commentSchema>

export function CommentForm({ postId }: { postId: string }) {
  const currentUser = useCurrentUser()
  const location = useLocation()
  const createComment = useCreateComment(postId)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { text: '' },
  })

  const text = watch('text')

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-5 text-center">
        <p className="text-sm text-muted-foreground">
          Войдите, чтобы оставить комментарий.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link to="/login" state={{ from: location.pathname }}>
            <LogIn />
            Войти
          </Link>
        </Button>
      </div>
    )
  }

  const onSubmit = (values: CommentFormValues) => {
    createComment.mutate(
      { text: values.text, post_id: postId, author_id: currentUser.id },
      {
        onSuccess: () => {
          reset()
          toast.success('Комментарий добавлен')
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2" noValidate>
      <div className="flex gap-3">
        <Avatar name={currentUser.username} size="sm" className="mt-1" />
        <div className="flex-1 space-y-2">
          <Textarea
            placeholder={`Написать от имени ${currentUser.username}…`}
            className="min-h-20"
            aria-label="Текст комментария"
            aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? 'comment-error' : undefined}
            {...register('text')}
          />
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <FieldError id="comment-error" message={errors.text?.message} />
              {!errors.text ? (
                <span className="text-xs text-muted-foreground">
                  {text.length}/500
                </span>
              ) : null}
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={createComment.isPending || text.trim().length === 0}
            >
              {createComment.isPending ? <Spinner /> : <Send />}
              Отправить
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
