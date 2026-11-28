import { ChevronsUpDown, LogOut, PenLine, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useCurrentUser,
  useIsAuthenticated,
  useLogout,
} from '@/features/auth/hooks'

export function AuthMenu() {
  const isAuthenticated = useIsAuthenticated()
  const user = useCurrentUser()
  const logout = useLogout()

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-9" asChild>
          <Link to="/login">Войти</Link>
        </Button>
        <Button size="sm" className="h-9" asChild>
          <Link to="/register">Регистрация</Link>
        </Button>
      </div>
    )
  }

  if (!user) {
    return <Skeleton className="h-9 w-36 rounded-lg" />
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-2 pl-1.5 pr-2.5"
          aria-label="Меню профиля"
        >
          <Avatar name={user.username} size="xs" />
          <span className="max-w-28 truncate text-xs font-medium">
            {user.username}
          </span>
          <ChevronsUpDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link to={`/authors/${user.id}`}>
            <UserRound />
            Мой профиль
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/posts/new">
            <PenLine />
            Написать пост
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => logout()}
          className="text-destructive focus:text-destructive"
        >
          <LogOut />
          Выйти
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
