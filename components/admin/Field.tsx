import type { ReactNode } from 'react'

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-semibold text-(--color-text)">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-(--color-text-muted)">{hint}</p>}
    </div>
  )
}
