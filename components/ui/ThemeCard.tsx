import type { ReactNode } from 'react'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

export function ThemeCard({ color, label, meta, actions, opacity = 1, children }: {
  color: string | null
  label: string
  meta: ReactNode
  actions?: ReactNode
  opacity?: number
  children?: ReactNode
}) {
  return (
    <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden mb-4" style={{ opacity }}>
      <div className="relative flex items-center gap-3.5 pl-6 pr-4 py-3.5 border-b border-(--color-border) bg-(--color-surface-alt)">
        <span className="absolute left-0 top-0 bottom-0 w-2" style={{ background: color ?? PALETTE[0] }} />
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-bold text-(--color-text)">{label}</div>
          <div className="text-[12px] text-(--color-text-muted) mt-0.5">{meta}</div>
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}
