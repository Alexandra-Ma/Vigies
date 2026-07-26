import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  active: boolean
  activeLabel?: string
  closedLabel?: string
  detail?: string
  className?: string
}

export function StatusBadge({ active, activeLabel = 'En cours', closedLabel = 'Clos', detail, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide',
        active
          ? 'bg-(--color-success-soft) text-(--color-success)'
          : 'bg-(--color-surface-alt) text-(--color-text-muted)',
        className,
      )}
    >
      {active ? activeLabel : closedLabel}
      {detail && <span className="font-semibold normal-case tracking-normal opacity-80">{detail}</span>}
    </span>
  )
}
