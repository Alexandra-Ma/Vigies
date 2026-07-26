'use client'

import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const SIZES = {
  sm: 'h-9 px-3 text-[12px]',
  md: 'h-10 px-3.5 text-[13px]',
  lg: 'min-h-11 px-4 text-[14px]',
}

interface ToggleChipProps {
  active: boolean
  onClick: () => void
  children: ReactNode
  icon?: ReactNode
  showCheck?: boolean
  size?: 'sm' | 'md' | 'lg'
  color?: string
  disabled?: boolean
  className?: string
}

/** Bouton « chip » togglable — remplace ~25 boutons à style inline on/off. */
export function ToggleChip({
  active, onClick, children, icon, showCheck, size = 'lg', color, disabled, className,
}: ToggleChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-xl border font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        SIZES[size],
        className,
      )}
      style={{
        borderColor: active ? (color ?? 'var(--color-primary)') : 'var(--color-border)',
        background: active ? (color ? `${color}15` : 'var(--color-primary-soft)') : 'var(--color-surface)',
        color: active ? (color ?? 'var(--color-primary)') : 'var(--color-text)',
      }}
    >
      {icon}
      {children}
      {showCheck && active && <Check size={14} strokeWidth={3} className="ml-auto" />}
    </button>
  )
}

interface ToggleTileProps {
  active: boolean
  onClick: () => void
  icon?: ReactNode
  label: string
  className?: string
}

/** Variante tuile (h-20, icône au-dessus du label, coche en coin). */
export function ToggleTile({ active, onClick, icon, label, className }: ToggleTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'h-20 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-[11px] font-semibold relative cursor-pointer transition-colors',
        className,
      )}
      style={{
        borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
        background: active ? 'var(--color-primary-soft)' : 'var(--color-surface)',
        color: active ? 'var(--color-primary)' : 'var(--color-text)',
      }}
    >
      {icon}
      <span className="text-center leading-tight px-1">{label}</span>
      {active && (
        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center">
          <Check size={10} strokeWidth={3} />
        </span>
      )}
    </button>
  )
}
