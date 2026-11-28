import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('size-4 animate-spin', className)} aria-hidden />
}

export function PageLoader({ label = 'Загрузка…' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-24 text-muted-foreground"
    >
      <Spinner className="size-6" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
