import { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
}

const variants = {
  default: 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)] border-[var(--color-border)]',
  primary: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] border-[var(--color-primary-soft)]',
  success: 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success-soft)]',
  warning: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-[var(--color-warning-soft)]',
  danger: 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger-soft)]',
}

export function Tag({ children, variant = 'default' }: TagProps) {
  return (
    <span className={[
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border',
      variants[variant],
    ].join(' ')}>
      {children}
    </span>
  )
}
