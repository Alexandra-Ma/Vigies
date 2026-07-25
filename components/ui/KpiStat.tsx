import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const COLORS = {
  default: 'text-(--color-text)',
  primary: 'text-(--color-primary)',
  success: 'text-(--color-success)',
  warning: 'text-(--color-warning)',
}

const SIZES = {
  sm: 'text-base',
  md: 'text-[22px]',
  lg: 'text-[26px]',
}

interface KpiStatProps {
  value: ReactNode
  label: string
  color?: 'default' | 'primary' | 'success' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  align?: 'left' | 'center'
  className?: string
}

export function KpiStat({ value, label, color = 'default', size = 'md', align = 'left', className }: KpiStatProps) {
  return (
    <div className={cn(align === 'center' && 'text-center', className)}>
      <div className={cn('font-bold leading-none tabular-nums', SIZES[size], COLORS[color])}>{value}</div>
      <div className="mt-1 text-[11px] font-semibold text-(--color-text-muted) uppercase tracking-wide">{label}</div>
    </div>
  )
}
