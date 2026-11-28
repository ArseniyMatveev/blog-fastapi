import { PenLine } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <PenLine className="size-4" aria-hidden />
          <span>Inkwell — демо-блог на FastAPI + React</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="transition-colors hover:text-foreground">
            Лента
          </Link>
          <Link to="/authors" className="transition-colors hover:text-foreground">
            Авторы
          </Link>
        </div>
      </div>
    </footer>
  )
}
