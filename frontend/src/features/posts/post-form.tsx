import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field-error'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

const postFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Заголовок должен содержать минимум 3 символа')
    .max(200, 'Максимум 200 символов'),
  content: z.string().trim().min(1, 'Добавьте текст поста'),
  published: z.boolean(),
})

export type PostFormValues = z.infer<typeof postFormSchema>

interface PostFormProps {
  defaultValues?: Partial<PostFormValues>
  submitLabel?: string
  isPending?: boolean
  onSubmit: (values: PostFormValues) => void
  onCancel: () => void
}

export function PostForm({
  defaultValues,
  submitLabel = 'Сохранить',
  isPending = false,
  onSubmit,
  onCancel,
}: PostFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: '',
      content: '',
      published: false,
      ...defaultValues,
    },
  })

  const content = watch('content')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="title">Заголовок</Label>
          <span className="text-xs text-muted-foreground">до 200 символов</span>
        </div>
        <Input
          id="title"
          placeholder="О чём этот пост?"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
          {...register('title')}
        />
        <FieldError id="title-error" message={errors.title?.message} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="content">Текст</Label>
          <span className="text-xs text-muted-foreground">
            {content.trim() ? content.trim().split(/\s+/).length : 0} слов
          </span>
        </div>
        <Textarea
          id="content"
          placeholder="Поделитесь мыслями…"
          className="min-h-[320px] leading-relaxed"
          aria-invalid={Boolean(errors.content)}
          aria-describedby={errors.content ? 'content-error' : undefined}
          {...register('content')}
        />
        <FieldError id="content-error" message={errors.content?.message} />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-4">
        <div className="pr-4">
          <Label htmlFor="published" className="text-sm">
            Опубликовать сразу
          </Label>
          <p className="mt-1 text-xs text-muted-foreground">
            Выключено — пост сохранится как черновик.
          </p>
        </div>
        <Controller
          control={control}
          name="published"
          render={({ field }) => (
            <Switch
              id="published"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          Отмена
        </Button>
        <Button type="submit" disabled={isPending || !isDirty}>
          {isPending ? <Spinner /> : <Save />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
