import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field-error'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'

const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Минимум 3 символа')
    .max(20, 'Максимум 20 символов'),
  email: z.string().trim().email('Введите корректный email'),
})

export type ProfileFormValues = z.infer<typeof profileSchema>

interface ProfileFormProps {
  defaultValues: ProfileFormValues
  isPending?: boolean
  onSubmit: (values: ProfileFormValues) => void
  onCancel: () => void
}

export function ProfileForm({
  defaultValues,
  isPending = false,
  onSubmit,
  onCancel,
}: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="profile-username">Имя пользователя</Label>
        <Input
          id="profile-username"
          autoComplete="username"
          aria-invalid={Boolean(errors.username)}
          aria-describedby={
            errors.username ? 'profile-username-error' : undefined
          }
          {...register('username')}
        />
        <FieldError
          id="profile-username-error"
          message={errors.username?.message}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile-email">Email</Label>
        <Input
          id="profile-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'profile-email-error' : undefined}
          {...register('email')}
        />
        <FieldError id="profile-email-error" message={errors.email?.message} />
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Отмена
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? <Spinner /> : null}
          Сохранить
        </Button>
      </div>
    </form>
  )
}
