import { Menu, PenLine, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AuthMenu } from '@/components/layout/auth-menu'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useIsAuthenticated } from '@/features/auth/hooks'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', label: 'Лента', end: true },
  { to: '/authors', label: 'Авторы', end: false },
]

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-secondary text-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
  )
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useIsAuthenticated()

  const go = (to: string) => {
    setMobileOpen(false)
    navigate(to)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg font-semibold tracking-tight"
            aria-label="Inkwell — на главную"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <PenLine className="size-4" />
            </span>
            <span className="text-[15px]">Inkwell</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <AuthMenu />
          <ThemeToggle />
          {isAuthenticated ? (
            <Button size="sm" asChild className="h-9">
              <Link to="/posts/new">
                <Plus />
                Написать
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Открыть меню">
                <Menu className="size-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="top-20 max-w-[calc(100%-2rem)] translate-y-0 sm:max-w-sm">
              <DialogTitle className="sr-only">Меню</DialogTitle>
              <DialogDescription className="sr-only">
                Навигация по сайту
              </DialogDescription>
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = item.end
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to)
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => go(item.to)}
                      className={cn(
                        'flex items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-secondary text-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-col gap-3 border-t border-border pt-4">
                <AuthMenu />
                {isAuthenticated ? (
                  <Button onClick={() => go('/posts/new')}>
                    <Plus />
                    Написать пост
                  </Button>
                ) : null}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  )
}
