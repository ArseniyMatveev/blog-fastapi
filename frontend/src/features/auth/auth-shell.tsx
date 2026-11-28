import { PenLine } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { Card } from '@/components/ui/card'

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <Link
        to="/"
        className="mb-8 flex items-center gap-2 rounded-lg font-semibold tracking-tight"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
          <PenLine className="size-4" />
        </span>
        <span className="text-lg">Inkwell</span>
      </Link>

      <Card className="w-full max-w-md p-6 shadow-lg sm:p-8">{children}</Card>

      <p className="mt-6 text-xs text-muted-foreground">
        Блог на FastAPI + React
      </p>
    </div>
  )
}
