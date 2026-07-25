'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { InlineError } from '@/components/ui/InlineError'
import { COLOR_PALETTE } from '@/lib/color-palette'

interface QuickCreateRowProps {
  title: string
  placeholder: string
  hint?: string
  withColor?: boolean
  /** null/void = succès ; string = message d'erreur affiché sous la rangée. */
  onCreate: (label: string, color?: string) => Promise<string | null | void> | string | null | void
}

export function QuickCreateRow({ title, placeholder, hint, withColor, onCreate }: QuickCreateRowProps) {
  const [label, setLabel] = useState('')
  const [color, setColor] = useState(COLOR_PALETTE[0])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const can = label.trim().length > 0 && !busy

  const submit = async () => {
    if (!can) return
    setBusy(true)
    setError(null)
    const res = await onCreate(label.trim(), withColor ? color : undefined)
    setBusy(false)
    if (typeof res === 'string' && res) {
      setError(res)
      return
    }
    setLabel('')
  }

  return (
    <div className="bg-(--color-surface) rounded-xl border-2 border-dashed border-(--color-border) p-3.5 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Plus size={15} className="text-(--color-primary)" />
        <div className="text-[13px] font-bold text-(--color-text)">{title}</div>
        {hint && <div className="text-[11px] text-(--color-text-faint) ml-auto">{hint}</div>}
      </div>
      <div className="flex gap-2.5">
        {withColor && <ColorPicker value={color} onChange={setColor} />}
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={placeholder}
          className="flex-1 h-9 px-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
          style={withColor ? { borderLeftWidth: 6, borderLeftColor: color } : undefined}
        />
        <button
          onClick={submit}
          disabled={!can}
          className={cn(
            'h-9 px-4 rounded-lg border-none text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors',
            can
              ? 'bg-(--color-primary) text-(--color-on-primary) cursor-pointer hover:bg-(--color-primary-hover)'
              : 'bg-(--color-surface-alt) text-(--color-text-faint) cursor-not-allowed',
          )}
        >
          <Plus size={14} />Créer
        </button>
      </div>
      {error && <InlineError message={error} className="mt-3" />}
    </div>
  )
}
