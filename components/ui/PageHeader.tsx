import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

/** En-tête de page liste : titre + sous-titre + action à droite. */
export function PageHeader({ title, subtitle, action }: {
  title: string
  subtitle?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-6">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-(--color-text-muted) mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/** En-tête sticky avec bouton retour rond (pages de saisie / détail). */
export function StickyPageHeader({ backHref, overline, title, meta, action }: {
  backHref: string
  overline?: string
  title: ReactNode
  meta?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 mb-6 px-4 sm:px-6 py-3 bg-(--color-bg) border-b border-(--color-border)">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          className="w-9 h-9 rounded-xl bg-(--color-surface-alt) flex items-center justify-center shrink-0 text-(--color-text-muted) hover:text-(--color-text) transition-colors no-underline"
          aria-label="Retour"
        >
          <ChevronLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          {overline && (
            <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">{overline}</p>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <div className="text-lg font-bold text-(--color-text) tracking-tight truncate">{title}</div>
            {meta}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}
