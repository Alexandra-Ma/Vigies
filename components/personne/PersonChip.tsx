'use client'
import { UserCheck, X } from 'lucide-react'

export function PersonChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full bg-(--color-primary-soft) text-(--color-primary) text-[12px] font-semibold">
      <UserCheck size={11} strokeWidth={2.5} />
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:opacity-70 cursor-pointer transition-opacity">
        <X size={11} strokeWidth={3} />
      </button>
    </span>
  )
}
