'use client'
import { useState, useEffect } from 'react'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState(value)

  useEffect(() => { setDraft(value) }, [value])

  const commit = (v: string) => {
    setDraft(v)
    if (HEX_RE.test(v)) onChange(v)
  }

  const swatchColor = HEX_RE.test(draft) ? draft : 'transparent'

  return (
    <div className="flex items-center gap-2">
      <label
        className="relative w-9 h-9 rounded-lg border border-(--color-border) cursor-pointer shrink-0 overflow-hidden"
        style={{ background: swatchColor }}
        title="Choisir une couleur"
      >
        <input
          type="color"
          value={HEX_RE.test(draft) ? draft : '#000000'}
          onChange={e => commit(e.target.value)}
          className="absolute -top-1 -left-1 w-11 h-11 cursor-pointer border-none p-0 bg-transparent"
        />
      </label>
      <input
        value={draft}
        onChange={e => commit(e.target.value)}
        placeholder="#4F46E5"
        maxLength={7}
        spellCheck={false}
        className="h-9 px-3 w-28 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[13px] font-mono uppercase outline-none focus:border-(--color-primary) transition-colors"
      />
    </div>
  )
}
