import { CalendarDays, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { User } from '@/api/types'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/hooks'
import { formatDate } from '@/lib/utils'

export function UserCard({ user }: { user: User }) {
  const currentUser = useCurrentUser()
  const isSelf = currentUser?.id === user.id

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-center gap-3">
        <Avatar name={user.username} size="lg" />
        <div className="min-w-0">
          <Link
            to={`/authors/${user.id}`}
            className="block truncate font-semibold tracking-tight hover:underline"
          >
            {user.username}
          </Link>
          <p className="truncate text-xs text-muted-foreground">
            {isSelf ? 'Это вы' : 'Автор блога'}
          </p>
        </div>
      </div>

      {isSelf ? (
        <Badge variant="success" className="mt-4 w-fit">
          Вы
        </Badge>
      ) : null}

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="size-3.5 shrink-0" />
          <span className="truncate">{user.email}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-3.5 shrink-0" />
          <span>С нами с {formatDate(user.created_at, 'd MMM yyyy')}</span>
        </div>
      </dl>

      <div className="mt-5 border-t border-border/70 pt-4">
        <Button variant="outline" size="sm" className="w-full" asChild>
          <Link to={`/authors/${user.id}`}>Посты автора</Link>
        </Button>
      </div>
    </Card>
  )
}
