'use client'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ConfirmDialog({ title, body, error, confirmLabel = 'Confirmer', danger = true, onCancel, onConfirm }: {
  title: string; body: React.ReactNode; error?: string | null; confirmLabel?: string; danger?: boolean; onCancel: () => void; onConfirm: () => void
}) {
  return (
    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-6" onClick={onCancel}>
      <div className="bg-(--color-bg) rounded-2xl w-full max-w-105 shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-5 pt-5 pb-2">
          <div className="flex items-center gap-3 mb-2.5">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', danger ? 'bg-(--color-danger-soft) text-(--color-danger)' : 'bg-(--color-warning-soft) text-(--color-warning)')}>
              <AlertCircle size={20} />
            </div>
            <div className="text-[17px] font-bold text-(--color-text)">{title}</div>
          </div>
          <div className="text-[13px] text-(--color-text-muted) leading-relaxed pl-12">{body}</div>
          {error && (
            <div className="mt-2.5 ml-12 px-3 py-2 rounded-lg bg-(--color-danger-soft) text-(--color-danger) text-[12px] font-semibold">{error}</div>
          )}
        </div>
        <div className="px-5 py-4 bg-(--color-surface) border-t border-(--color-border) flex gap-2.5 justify-end mt-3.5">
          <button onClick={onCancel} className="h-9 px-4 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <button onClick={onConfirm} className={cn('h-9 px-4 rounded-lg border-none text-white text-[13px] font-bold cursor-pointer transition-colors', danger ? 'bg-(--color-danger) hover:opacity-90' : 'bg-(--color-primary) hover:bg-(--color-primary-hover)')}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
