'use client'
import { cn } from '@/lib/utils'

export function Switch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className={cn('w-11 h-6 rounded-full border-none cursor-pointer relative p-0 shrink-0 transition-colors', value ? 'bg-(--color-primary)' : 'bg-(--color-border)')}>
      <div className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all', value ? 'left-[calc(100%-22px)]' : 'left-0.5')} />
    </button>
  )
}
