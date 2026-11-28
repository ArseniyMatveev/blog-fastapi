import { Compass, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <Compass className="size-7" />
      </div>
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">
        Страница не найдена
      </h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Такой страницы нет или она была перемещена.
      </p>
      <Button className="mt-6" asChild>
        <Link to="/">
          <Home />
          На главную
        </Link>
      </Button>
    </div>
  )
}
