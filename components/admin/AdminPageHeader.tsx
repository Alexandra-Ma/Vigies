import type { ReactNode } from 'react'

/** En-tête des pages admin (titre + compteur + description + action + rangée filtres). */
export function AdminPageHeader({ title, count, description, action, children }: {
  title: string
  count?: ReactNode
  description?: ReactNode
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
      <div className="flex items-baseline gap-3.5">
        <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">{title}</h1>
        {count != null && <span className="text-[13px] text-(--color-text-muted)">{count}</span>}
        {action && <div className="ml-auto self-center">{action}</div>}
      </div>
      {description && (
        <p className="text-[12px] text-(--color-text-muted) mt-2 leading-snug m-0">{description}</p>
      )}
      {children && <div className="mt-3">{children}</div>}
    </div>
  )
}
