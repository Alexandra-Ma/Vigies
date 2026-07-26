import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'

export function SwitchField({ label, hint, value, onChange, tone = 'default' }: {
  label: string
  hint?: string
  value: boolean
  onChange: (v: boolean) => void
  tone?: 'default' | 'danger'
}) {
  return (
    <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
      <div className="flex-1">
        <div className={cn('text-[13px] font-semibold', tone === 'danger' ? 'text-(--color-danger)' : 'text-(--color-text)')}>{label}</div>
        {hint && <div className="text-[11px] text-(--color-text-muted) mt-0.5">{hint}</div>}
      </div>
      <Switch value={value} onChange={onChange} />
    </div>
  )
}
