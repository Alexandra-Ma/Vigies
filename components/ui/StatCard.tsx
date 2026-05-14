import { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  subColor?: string
  icon?: ReactNode
}

export function StatCard({ label, value, sub, subColor, icon }: StatCardProps) {
  return (
    <Card padding="md">
      <div className="flex items-center gap-1.5 text-[var(--color-text-muted)] text-xs font-semibold uppercase tracking-wider mb-1">
        {icon}
        {label}
      </div>
      <div className="text-[28px] font-bold text-[var(--color-text)] tabular-nums tracking-tight leading-none mt-1">
        {value}
      </div>
      {sub && (
        <div className="text-xs font-semibold mt-1" style={{ color: subColor || 'var(--color-text-muted)' }}>
          {sub}
        </div>
      )}
    </Card>
  )
}
