import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('rounded-2xl bg-(--color-surface-alt) animate-pulse', className)} />
}

export function SkeletonList({ count = 3, itemClassName = 'h-24', className }: {
  count?: number
  itemClassName?: string
  className?: string
}) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={itemClassName} />
      ))}
    </div>
  )
}
