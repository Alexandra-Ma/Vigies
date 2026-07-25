'use client'

import { useEffect, type ReactNode } from 'react'
import { X, Check } from 'lucide-react'

interface DrawerProps {
  onClose: () => void
  overline: string
  title: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/**
 * Panneau latéral (overlay + panneau droit) positionné dans le conteneur
 * `relative` parent. Ferme sur Escape / clic overlay. Remplace 7 scaffolds admin.
 */
export function Drawer({ onClose, overline, title, footer, children }: DrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="absolute top-0 right-0 bottom-0 w-full max-w-105 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]"
      >
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">{overline}</div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5 truncate">{title}</div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">{footer}</div>
        )}
      </div>
    </>
  )
}

export function DrawerFooter({ onCancel, onSubmit, submitLabel = 'Enregistrer', submitIcon, disabled, loading }: {
  onCancel: () => void
  onSubmit: () => void
  submitLabel?: string
  submitIcon?: ReactNode
  disabled?: boolean
  loading?: boolean
}) {
  return (
    <>
      <button
        onClick={onCancel}
        className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
      >
        Annuler
      </button>
      <button
        onClick={onSubmit}
        disabled={disabled || loading}
        className="flex-2 h-10 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitIcon ?? <Check size={15} />}
        {submitLabel}
      </button>
    </>
  )
}
