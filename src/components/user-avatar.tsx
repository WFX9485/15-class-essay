import type { User } from '@/data/fixtures'
import { cn } from '@/lib/utils'

export function UserAvatar({
  user,
  className,
}: {
  user?: User
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white',
        className,
      )}
      style={{ background: user?.color ?? 'var(--muted-foreground)' }}
    >
      {user?.name.slice(0, 1) ?? '?'}
    </span>
  )
}
