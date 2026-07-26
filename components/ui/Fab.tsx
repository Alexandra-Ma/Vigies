'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FabProps {
  onClick: () => void
  ariaLabel: string
  icon: ReactNode
  badge?: number
  hideAbove?: 'md' | 'lg'
  className?: string
}

export function Fab({ onClick, ariaLabel, icon, badge, hideAbove, className }: FabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        'fixed bottom-6 right-5 z-30 w-14 h-14 rounded-full bg-(--color-primary) text-(--color-on-primary) shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95',
        hideAbove === 'md' && 'md:hidden',
        hideAbove === 'lg' && 'lg:hidden',
        className,
      )}
    >
      {icon}
      {badge != null && badge > 0 && (
        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-(--color-danger) text-white text-[11px] font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  )
}
