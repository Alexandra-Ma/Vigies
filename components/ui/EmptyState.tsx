import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  variant?: 'plain' | 'dashed'
  className?: string
}

export function EmptyState({ title, description, icon, action, variant = 'plain', className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6',
        variant === 'dashed' && 'rounded-2xl border-2 border-dashed border-(--color-border)',
        className,
      )}
    >
      {icon && <div className="mb-3 text-(--color-text-faint)">{icon}</div>}
      <p className="text-sm font-semibold text-(--color-text)">{title}</p>
      {description && <p className="mt-1 text-sm text-(--color-text-muted)">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
