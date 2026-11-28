import { Search, UserRound, UserPlus, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth/hooks'
import { UserCard } from '@/features/users/user-card'
import { UserGridSkeleton } from '@/features/users/user-card-skeleton'
import { useUsers } from '@/features/users/hooks'

export function AuthorsPage() {
  const [search, setSearch] = useState('')
  const usersQuery = useUsers()
  const currentUser = useCurrentUser()

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    const users = usersQuery.data ?? []
    if (!query) return users
    return users.filter(
      (user) =>
        user.username.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query),
    )
  }, [usersQuery.data, search])

  const hasUsers = (usersQuery.data ?? []).length > 0

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Авторы
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Люди, которые пишут и обсуждают заметки в Inkwell.
          </p>
        </div>
        {currentUser ? (
          <Button asChild>
            <Link to={`/authors/${currentUser.id}`}>
              <UserRound />
              Мой профиль
            </Link>
          </Button>
        ) : (
          <Button asChild>
            <Link to="/register">
              <UserPlus />
              Создать аккаунт
            </Link>
          </Button>
        )}
      </div>

      {hasUsers ? (
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск по имени или email…"
            className="pl-9"
            aria-label="Поиск авторов"
          />
        </div>
      ) : null}

      {usersQuery.isLoading ? (
        <UserGridSkeleton />
      ) : usersQuery.isError ? (
        <ErrorState
          message={getErrorMessage(usersQuery.error)}
          onRetry={() => void usersQuery.refetch()}
        />
      ) : !hasUsers ? (
        <EmptyState
          icon={Users}
          title="Пока нет авторов"
          description="Зарегистрируйтесь, чтобы стать первым автором блога."
          action={
            <Button asChild>
              <Link to="/register">
                <UserPlus />
                Создать аккаунт
              </Link>
            </Button>
          }
        />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Ничего не найдено"
          description="Попробуйте изменить поисковый запрос."
          action={
            <Button variant="outline" onClick={() => setSearch('')}>
              Сбросить поиск
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      )}
    </div>
  )
}
