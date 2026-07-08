'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useReferentiel } from '@/lib/hooks/useReferentiel'

export type ZoneItem = { id: string; label: string }

async function findOrCreateZone(label: string): Promise<ZoneItem> {
  const res = await fetch('/api/zones/find-or-create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ label }),
  })
  return res.json()
}

function useClickOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside()
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [active, ref, onOutside])
}

function Suggestions({ query, options, exclude, onPick, onCreate }: {
  query: string
  options: ZoneItem[]
  exclude: Set<string>
  onPick: (z: ZoneItem) => void
  onCreate: (label: string) => void
}) {
  const q = query.trim().toLowerCase()
  const filtered = options
    .filter(o => !exclude.has(o.id))
    .filter(o => !q || o.label.toLowerCase().includes(q))
    .slice(0, 8)
  const exactMatch = filtered.some(o => o.label.toLowerCase() === q)

  if (filtered.length === 0 && !q) return null

  return (
    <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-64 overflow-y-auto bg-(--color-surface) border border-(--color-border) rounded-lg shadow-lg py-1">
      {filtered.map(o => (
        <button
          key={o.id}
          type="button"
          onMouseDown={e => { e.preventDefault(); onPick(o) }}
          className="w-full px-3 py-2 text-left text-[13px] font-medium text-(--color-text) hover:bg-(--color-surface-alt) transition-colors cursor-pointer border-none bg-transparent"
        >
          {o.label}
        </button>
      ))}
      {q && !exactMatch && (
        <button
          type="button"
          onMouseDown={e => { e.preventDefault(); onCreate(query.trim()) }}
          className="w-full px-3 py-2 text-left text-[13px] font-semibold text-(--color-primary) hover:bg-(--color-surface-alt) transition-colors cursor-pointer border-none bg-transparent inline-flex items-center gap-1.5"
        >
          <Plus size={13} />Créer « {query.trim()} »
        </button>
      )}
      {filtered.length === 0 && !q && (
        <div className="px-3 py-2 text-[12px] text-(--color-text-muted)">Aucune zone</div>
      )}
    </div>
  )
}

export function ZoneCombobox({ value, onChange, placeholder = 'Rechercher ou créer une zone…', className }: {
  value: ZoneItem | null
  onChange: (zone: ZoneItem | null) => void
  placeholder?: string
  className?: string
}) {
  const options = useReferentiel<ZoneItem>('/api/referentiels/zones')
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, () => setOpen(false), open)

  const commit = async (label: string) => {
    if (!label.trim()) { setOpen(false); setQuery(''); return }
    const existing = options.find(o => o.label.toLowerCase() === label.trim().toLowerCase())
    const zone = existing ?? await findOrCreateZone(label)
    onChange(zone)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div className="relative">
        <input
          value={open ? query : (value?.label ?? '')}
          onChange={e => { setQuery(e.target.value); if (!open) setOpen(true) }}
          onFocus={() => { setQuery(''); setOpen(true) }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(query) } }}
          placeholder={placeholder}
          className="w-full h-11 pl-3.5 pr-9 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[14px] font-semibold outline-none focus:border-(--color-primary) transition-colors"
        />
        {value && !open && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-(--color-text-faint) hover:text-(--color-text) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {open && (
        <Suggestions
          query={query}
          options={options}
          exclude={new Set()}
          onPick={z => { onChange(z); setQuery(''); setOpen(false) }}
          onCreate={commit}
        />
      )}
    </div>
  )
}

export function ZoneMultiCombobox({ value, onChange, placeholder = 'Ajouter une zone…', className }: {
  value: ZoneItem[]
  onChange: (zones: ZoneItem[]) => void
  placeholder?: string
  className?: string
}) {
  const options = useReferentiel<ZoneItem>('/api/referentiels/zones')
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useClickOutside(ref, () => setOpen(false), open)

  const selectedIds = useMemo(() => new Set(value.map(z => z.id)), [value])

  const pick = (zone: ZoneItem) => {
    if (!value.some(z => z.id === zone.id)) onChange([...value, zone])
    setQuery('')
    setOpen(false)
  }

  const create = async (label: string) => {
    if (!label.trim()) { setOpen(false); setQuery(''); return }
    const zone = await findOrCreateZone(label)
    pick(zone)
  }

  const remove = (id: string) => onChange(value.filter(z => z.id !== id))

  return (
    <div ref={ref} className={cn('relative', className)}>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {value.map(z => (
            <span key={z.id} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl text-[12px] font-semibold"
              style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
              {z.label}
              <button type="button" onClick={() => remove(z.id)}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer border-none bg-transparent">
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="relative">
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); if (!open) setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); create(query) } }}
          placeholder={placeholder}
          className="w-full h-10 px-3 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
        />
      </div>
      {open && (
        <Suggestions
          query={query}
          options={options}
          exclude={selectedIds}
          onPick={pick}
          onCreate={create}
        />
      )}
    </div>
  )
}
