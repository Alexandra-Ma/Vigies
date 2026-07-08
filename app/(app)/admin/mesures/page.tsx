'use client'
import { useState, useMemo, useEffect, useRef } from 'react'
import { Search, Plus, X, Check, Settings, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ThemeCard } from '@/components/ui/ThemeCard'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

type Theme = { id: string; label: string; color: string | null }
type Categorie = { id: string; label: string; theme_id: string; theme: Theme; _count: { mesures: number } }
type Mesure = {
  id: string; label: string; archived: boolean
  categorie_id: string; categorie: Categorie & { theme: Theme }; _count: { accompagnements: number }
}

function MesureDrawer({ mesure, onClose, onSave, categories }: {
  mesure: Mesure | Partial<Mesure> | null; onClose: () => void; onSave: (m: Partial<Mesure>) => void; categories: Categorie[]
}) {
  const isNew = !mesure?.id
  const [form, setForm] = useState<Partial<Mesure>>(mesure ?? { label: '', categorie_id: categories[0]?.id })

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-110 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvelle mesure' : 'Modifier la mesure'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{isNew ? 'Ajouter' : form.label}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom de la mesure</label>
            <input value={form.label ?? ''} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="ex. Ouverture des droits CPAM"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Sous-catégorie</label>
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map(c => (
                <button key={c.id} onClick={() => setForm(f => ({ ...f, categorie_id: c.id }))} className={cn(
                  'px-2.5 py-2.5 rounded-lg cursor-pointer font-[inherit] border transition-colors flex items-center gap-2 text-left',
                  form.categorie_id === c.id ? '' : 'border-(--color-border) bg-(--color-surface)',
                )} style={form.categorie_id === c.id ? { border: `1.5px solid ${c.theme.color ?? PALETTE[0]}`, background: (c.theme.color ?? PALETTE[0]) + '15' } : {}}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.theme.color ?? PALETTE[0] }} />
                  <span className="text-[13px] font-semibold text-(--color-text)">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {!isNew && (
            <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-(--color-text)">Activer cette mesure</div>
                <div className="text-[11px] text-(--color-text-muted) mt-0.5">Une mesure désactivée n'apparaît plus dans les formulaires de suivi</div>
              </div>
              <Switch value={!form.archived} onChange={v => setForm(f => ({ ...f, archived: !v }))} />
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <button onClick={() => form.label?.trim() && form.categorie_id && onSave(form)} className="flex-2 h-10 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center justify-center gap-1.5">
            <Check size={15} />{isNew ? 'Créer la mesure' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </>
  )
}

function QuickCreate({ categories, onCreate }: { categories: Categorie[]; onCreate: (m: { label: string; categorie_id: string }) => void }) {
  const [label, setLabel] = useState('')
  const [catId, setCatId] = useState(categories[0]?.id ?? '')
  const can = label.trim().length > 0 && catId !== ''

  useEffect(() => { if (!catId && categories[0]) setCatId(categories[0].id) }, [categories, catId])

  const submit = () => {
    if (!can) return
    onCreate({ label: label.trim(), categorie_id: catId })
    setLabel('')
  }

  return (
    <div className="bg-(--color-surface) rounded-xl border-2 border-dashed border-(--color-border) p-3.5 mb-5">
      <div className="flex items-center gap-2 mb-3">
        <Plus size={15} className="text-(--color-primary)" />
        <div className="text-[13px] font-bold text-(--color-text)">Créer rapidement une mesure</div>
        <div className="flex-1" />
        <div className="text-[11px] text-(--color-text-faint)">Nom · sous-catégorie</div>
      </div>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: '2fr 1.4fr auto' }}>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Nom</div>
          <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ex. Ouverture des droits CPAM…"
            className="w-full h-9 px-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors" />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Sous-catégorie</div>
          <FilterDropdown fullWidth value={catId} onChange={setCatId}
            options={categories.map(c => ({ id: c.id, label: `${c.theme.label} › ${c.label}`, color: c.theme.color }))} />
        </div>
        <div>
          <div className="text-[11px] text-transparent mb-1 select-none">·</div>
          <button onClick={submit} disabled={!can} className={cn(
            'h-9 px-4 rounded-lg border-none text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors',
            can ? 'bg-(--color-primary) text-(--color-on-primary) cursor-pointer hover:bg-(--color-primary-hover)' : 'bg-(--color-surface-alt) text-(--color-text-faint) cursor-not-allowed',
          )}>
            <Plus size={14} />Créer
          </button>
        </div>
      </div>
    </div>
  )
}

function FilterDropdown({ value, onChange, options, allLabel, fullWidth }: {
  value: string; onChange: (id: string) => void; options: { id: string; label: string; color: string | null }[]; allLabel?: string; fullWidth?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find(o => o.id === value)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  return (
    <div ref={ref} className={cn('relative', fullWidth && 'w-full')}>
      <button type="button" onClick={() => setOpen(o => !o)} className={cn(
        'h-9 pl-3 pr-8 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] font-semibold outline-none focus:border-(--color-primary) transition-colors cursor-pointer inline-flex items-center gap-2',
        fullWidth ? 'w-full' : 'min-w-45',
      )}>
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: selected?.color ?? 'var(--color-text-faint)' }} />
        <span className="truncate">{selected?.label ?? allLabel ?? ''}</span>
        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-(--color-text-muted) pointer-events-none" />
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-30 min-w-full w-max max-h-72 overflow-y-auto bg-(--color-surface) border border-(--color-border) rounded-lg shadow-lg py-1">
          {allLabel && (
            <button onClick={() => { onChange('all'); setOpen(false) }} className={cn(
              'w-full px-3 py-2 flex items-center gap-2 text-[13px] font-semibold text-left border-none bg-transparent cursor-pointer hover:bg-(--color-surface-alt) transition-colors',
              value === 'all' ? 'text-(--color-primary)' : 'text-(--color-text)',
            )}>
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: 'var(--color-text-faint)' }} />
              {allLabel}
            </button>
          )}
          {options.map(o => (
            <button key={o.id} onClick={() => { onChange(o.id); setOpen(false) }} className={cn(
              'w-full px-3 py-2 flex items-center gap-2 text-[13px] font-semibold text-left border-none bg-transparent cursor-pointer hover:bg-(--color-surface-alt) transition-colors whitespace-nowrap',
              value === o.id ? 'text-(--color-primary)' : 'text-(--color-text)',
            )}>
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: o.color ?? 'var(--color-text-faint)' }} />
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function MesuresPage() {
  const [query, setQuery] = useState('')
  const [themeFilter, setThemeFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [editing, setEditing] = useState<Mesure | Partial<Mesure> | null>(null)
  const [confirmDel, setConfirmDel] = useState<Mesure | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [mesures, setMesures] = useState<Mesure[]>([])
  const [categories, setCategories] = useState<Categorie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/mesures').then(r => r.json()),
      fetch('/api/mesure-categories').then(r => r.json()),
    ])
      .then(([m, c]) => { setMesures(m); setCategories(c) })
      .catch(() => { setMesures([]); setCategories([]) })
      .finally(() => setLoading(false))
  }, [])

  const themes = useMemo(() => {
    const seen = new Map<string, Theme>()
    categories.forEach(c => { if (!seen.has(c.theme_id)) seen.set(c.theme_id, c.theme) })
    return Array.from(seen.values())
  }, [categories])

  const subCategories = useMemo(
    () => themeFilter === 'all' ? categories : categories.filter(c => c.theme_id === themeFilter),
    [categories, themeFilter],
  )

  useEffect(() => {
    if (catFilter !== 'all' && !subCategories.some(c => c.id === catFilter)) setCatFilter('all')
  }, [subCategories, catFilter])

  const filtered = useMemo(() => mesures.filter(m => {
    if (themeFilter !== 'all' && m.categorie.theme_id !== themeFilter) return false
    if (catFilter !== 'all' && m.categorie_id !== catFilter) return false
    if (!query.trim()) return true
    return m.label.toLowerCase().includes(query.toLowerCase())
  }), [mesures, query, catFilter, themeFilter])

  const grouped = useMemo(() => {
    const g: Record<string, Record<string, Mesure[]>> = {}
    filtered.forEach(m => {
      const byCat = g[m.categorie.theme_id] || (g[m.categorie.theme_id] = {})
      ;(byCat[m.categorie_id] = byCat[m.categorie_id] || []).push(m)
    })
    return g
  }, [filtered])

  const onCreate = async (m: { label: string; categorie_id: string }) => {
    const res = await fetch('/api/mesures', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(m),
    })
    if (!res.ok) return
    const created = await res.json()
    setMesures(prev => [created, ...prev])
  }

  const onDelete = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`/api/mesures/${id}`, { method: 'DELETE' })
    if (res.status === 204) {
      setMesures(prev => prev.filter(m => m.id !== id))
      setConfirmDel(null)
      return
    }
    const data = await res.json().catch(() => null)
    setDeleteError(data?.error ?? 'Suppression impossible.')
  }

  const onSave = async (m: Partial<Mesure>) => {
    const payload = { label: m.label, categorie_id: m.categorie_id, archived: m.archived }
    if (m.id) {
      const res = await fetch(`/api/mesures/${m.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        const updated = await res.json()
        setMesures(prev => prev.map(x => x.id === updated.id ? { ...x, ...updated } : x))
      }
    } else {
      const res = await fetch('/api/mesures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: m.label, categorie_id: m.categorie_id }),
      })
      if (res.ok) {
        const created = await res.json()
        setMesures(prev => [created, ...prev])
      }
    }
    setEditing(null)
  }

  const toggleArchived = async (m: Mesure) => {
    setMesures(prev => prev.map(x => x.id === m.id ? { ...x, archived: !x.archived } : x))
    const res = await fetch(`/api/mesures/${m.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !m.archived }),
    })
    if (!res.ok) setMesures(prev => prev.map(x => x.id === m.id ? { ...x, archived: m.archived } : x))
  }

  return (
    <>
      {/* Header */}
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Mesures</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {mesures.filter(m => !m.archived).length} actives · {mesures.length} total
          </span>
        </div>
        <div className="flex gap-2 items-center mt-3.5 flex-wrap">
          <div className="relative flex-1 min-w-60 max-w-80">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Recherche mesure…"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors" />
          </div>
          <FilterDropdown value={themeFilter} onChange={setThemeFilter} allLabel="Toutes les catégories"
            options={themes.map(t => ({ id: t.id, label: t.label, color: t.color }))} />
          <FilterDropdown value={catFilter} onChange={setCatFilter} allLabel="Toutes les sous-catégories"
            options={subCategories.map(c => ({ id: c.id, label: c.label, color: c.theme.color }))} />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreate categories={categories} onCreate={onCreate} />

        {loading && <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>}

        {!loading && themes.filter(t => grouped[t.id]).map(theme => {
          const catsForTheme = categories.filter(c => c.theme_id === theme.id && grouped[theme.id][c.id])
          const themeMesureCount = Object.values(grouped[theme.id]).reduce((sum, items) => sum + items.length, 0)
          return (
            <ThemeCard key={theme.id} color={theme.color} label={theme.label}
              meta={<>{themeMesureCount} mesure{themeMesureCount > 1 ? 's' : ''}</>}
            >
              {/* Sous-catégories */}
              <div className="p-4 flex flex-col gap-4">
                {catsForTheme.map(cat => {
                  const items = grouped[theme.id][cat.id]
                  return (
                    <div key={cat.id}>
                      <div className="flex items-center gap-2 mb-2.5">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: theme.color ?? PALETTE[0] }} />
                        <h3 className="text-[13px] font-bold text-(--color-text) tracking-tight m-0">{cat.label}</h3>
                        <span className="text-[11px] text-(--color-text-muted)">{items.length} mesure{items.length > 1 ? 's' : ''}</span>
                      </div>
                      <div className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                        {items.map(m => (
                          <div
                            key={m.id}
                            className="bg-(--color-bg) rounded-xl p-3.5 border border-(--color-border) flex items-center gap-3 transition-[border-color] hover:border-primary/40"
                            style={{ opacity: m.archived ? 0.5 : 1 }}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-[14px] font-semibold text-(--color-text)">{m.label}</div>
                              <div className="text-[11px] text-(--color-text-faint) mt-1 tabular-nums">
                                {m._count.accompagnements} accompagnement{m._count.accompagnements !== 1 ? 's' : ''}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <Switch value={!m.archived} onChange={() => toggleArchived(m)} />
                              <button onClick={() => setEditing(m)} title="Modifier"
                                className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors ml-1.5">
                                <Settings size={14} />
                              </button>
                              <button onClick={() => { setDeleteError(null); setConfirmDel(m) }} title="Supprimer"
                                className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ThemeCard>
          )
        })}

        {!loading && Object.keys(grouped).length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Aucune mesure ne correspond aux filtres.</div>
        )}
      </div>

      {editing !== null && (
        <MesureDrawer mesure={editing} onClose={() => setEditing(null)} onSave={onSave} categories={categories} />
      )}

      {confirmDel && (
        <ConfirmDialog
          title="Supprimer la mesure"
          body={
            confirmDel._count.accompagnements > 0
              ? <>Cette mesure est utilisée par <b>{confirmDel._count.accompagnements}</b> accompagnement{confirmDel._count.accompagnements > 1 ? 's' : ''}. Archivez-la plutôt que de la supprimer.</>
              : <>Supprimer définitivement <b>{confirmDel.label}</b> ? Cette action est irréversible.</>
          }
          error={deleteError}
          confirmLabel="Supprimer"
          onCancel={() => { setConfirmDel(null); setDeleteError(null) }}
          onConfirm={() => onDelete(confirmDel.id)}
        />
      )}
    </>
  )
}
