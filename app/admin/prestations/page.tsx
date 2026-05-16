'use client'
import { useState, useMemo } from 'react'
import { Search, Plus, X, Check, Settings, AlertCircle, Coffee, Utensils, BedDouble, Shirt, Sparkles, Droplets, Pill, Heart, FileText, Mail, Phone, Compass, Home, RefreshCw, type LucideIcon } from 'lucide-react'
import { ADMIN_PRESTATIONS, PRESTA_CATEGORIES, PRESTA_ICON_NAMES } from '@/lib/admin-data'
import type { AdminPrestation, PrestaCategory } from '@/lib/admin-data'
import { cn } from '@/lib/utils'

const ICON_MAP: Record<string, LucideIcon> = {
  Coffee, Utensils, BedDouble, Shirt, Sparkles, Droplets, Pill, Heart, FileText, Mail, Phone, Compass, Home, RefreshCw,
}

function Switch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className={cn('w-11 h-6 rounded-full border-none cursor-pointer relative p-0 shrink-0 transition-colors', value ? 'bg-(--color-primary)' : 'bg-(--color-border)')}>
      <div className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all', value ? 'left-[calc(100%-22px)]' : 'left-0.5')} />
    </button>
  )
}

function ConfirmDialog({ title, body, confirmLabel = 'Confirmer', danger = false, onCancel, onConfirm }: {
  title: string; body: React.ReactNode; confirmLabel?: string; danger?: boolean; onCancel: () => void; onConfirm: () => void
}) {
  return (
    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-6" onClick={onCancel}>
      <div className="bg-(--color-bg) rounded-2xl w-full max-w-[420px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-5 pt-5 pb-2">
          <div className="flex items-center gap-3 mb-2.5">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', danger ? 'bg-(--color-danger-soft) text-(--color-danger)' : 'bg-(--color-warning-soft) text-(--color-warning)')}>
              <AlertCircle size={20} />
            </div>
            <div className="text-[17px] font-bold text-(--color-text)">{title}</div>
          </div>
          <div className="text-[13px] text-(--color-text-muted) leading-relaxed pl-12">{body}</div>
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

function PrestaDrawer({ presta, onClose, onSave, categories }: {
  presta: AdminPrestation | null; onClose: () => void; onSave: (p: AdminPrestation) => void; categories: PrestaCategory[]
}) {
  const isNew = !presta
  const [form, setForm] = useState<AdminPrestation>(
    presta ?? { id: '', label: '', catId: categories[0]?.id ?? 'admin', icon: 'Heart', active: true, context: ['centre'], uses: 0 }
  )
  const update = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))
  const toggleCtx = (c: string) => setForm(f => ({
    ...f,
    context: f.context.includes(c) ? f.context.filter(x => x !== c) : [...f.context, c]
  }))

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-[440px] bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvelle prestation' : 'Modifier la prestation'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{isNew ? 'Ajouter' : form.label}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom de la prestation</label>
            <input value={form.label} onChange={e => update('label', e.target.value)} placeholder="ex. Douche"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Catégorie</label>
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map(c => (
                <button key={c.id} onClick={() => update('catId', c.id)} className={cn(
                  'px-2.5 py-2.5 rounded-lg cursor-pointer font-[inherit] border transition-colors flex items-center gap-2 text-left',
                  form.catId === c.id ? '' : 'border-(--color-border) bg-(--color-surface)',
                )} style={form.catId === c.id ? { border: `1.5px solid ${c.color}`, background: c.color + '15' } : {}}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                  <span className="text-[13px] font-semibold text-(--color-text)">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Icône</label>
            <div className="grid grid-cols-7 gap-1">
              {PRESTA_ICON_NAMES.map(name => {
                const I = ICON_MAP[name]
                if (!I) return null
                const on = form.icon === name
                return (
                  <button key={name} onClick={() => update('icon', name)} className={cn(
                    'aspect-square rounded-lg cursor-pointer border flex items-center justify-center transition-colors',
                    on ? 'border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary)' : 'border-(--color-border) bg-(--color-surface) text-(--color-text-muted) hover:bg-(--color-surface-alt)',
                  )}>
                    <I size={17} />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Disponible dans</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Où cette prestation peut-elle être saisie ?</div>
            <div className="flex gap-2">
              {[['maraude', 'Maraudes mobiles'], ["centre", "Centre d'accueil"]].map(([k, l]) => {
                const on = form.context.includes(k)
                return (
                  <button key={k} onClick={() => toggleCtx(k)} className={cn(
                    'flex-1 h-10 rounded-lg cursor-pointer font-[inherit] border text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors',
                    on ? 'border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary)' : 'border-(--color-border) bg-(--color-surface) text-(--color-text)',
                  )}>
                    {on && <Check size={13} strokeWidth={3} />}{l}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Activer cette prestation</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Une prestation désactivée n'apparaît plus dans les formulaires</div>
            </div>
            <Switch value={form.active} onChange={v => update('active', v)} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <button onClick={() => form.label.trim() && onSave(form)} className="flex-[2] h-10 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center justify-center gap-1.5">
            <Check size={15} />{isNew ? 'Créer la prestation' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </>
  )
}

function QuickCreate({ categories, onCreate }: { categories: PrestaCategory[]; onCreate: (p: AdminPrestation) => void }) {
  const [label, setLabel] = useState('')
  const [icon, setIcon] = useState('Coffee')
  const [catId, setCatId] = useState(categories[0]?.id ?? 'admin')
  const can = label.trim().length > 0
  const cat = categories.find(c => c.id === catId)

  const submit = () => {
    if (!can) return
    onCreate({ id: 'pr' + Date.now(), label: label.trim(), icon, catId, active: true, context: ['centre'], uses: 0 })
    setLabel(''); setIcon('Coffee'); setCatId(categories[0]?.id ?? 'admin')
  }

  return (
    <div className="bg-(--color-surface) rounded-xl border-2 border-dashed border-(--color-border) p-3.5 mb-5">
      <div className="flex items-center gap-2 mb-3">
        <Plus size={15} className="text-(--color-primary)" />
        <div className="text-[13px] font-bold text-(--color-text)">Créer rapidement une prestation</div>
        <div className="flex-1" />
        <div className="text-[11px] text-(--color-text-faint)">Nom · logo · catégorie</div>
      </div>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: '1.4fr 1fr 1fr auto' }}>
        {/* Name */}
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Nom</div>
          <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ex. Douche, Café, Courrier…"
            className="w-full h-9 px-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors" />
        </div>
        {/* Icon */}
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Logo</div>
          <div className="flex gap-1 flex-wrap p-1 rounded-lg border border-(--color-border) bg-(--color-bg) min-h-9">
            {PRESTA_ICON_NAMES.slice(0, 7).map(name => {
              const I = ICON_MAP[name]; if (!I) return null
              const on = icon === name
              return (
                <button key={name} onClick={() => setIcon(name)} title={name} className={cn(
                  'w-6 h-6 rounded flex items-center justify-center cursor-pointer border-none shrink-0 transition-colors',
                  on ? 'bg-(--color-primary)/20 text-(--color-primary)' : 'bg-transparent text-(--color-text-muted) hover:bg-(--color-surface-alt)',
                )}><I size={14} /></button>
              )
            })}
          </div>
          <div className="flex gap-1 mt-1">
            {PRESTA_ICON_NAMES.slice(7).map(name => {
              const I = ICON_MAP[name]; if (!I) return null
              const on = icon === name
              return (
                <button key={name} onClick={() => setIcon(name)} title={name} className={cn(
                  'w-6 h-6 rounded flex items-center justify-center cursor-pointer shrink-0 border transition-colors',
                  on ? 'border-(--color-primary) bg-(--color-primary)/10 text-(--color-primary)' : 'border-(--color-border) bg-(--color-surface) text-(--color-text-muted)',
                )}><I size={13} /></button>
              )
            })}
          </div>
        </div>
        {/* Category */}
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Catégorie</div>
          <select value={catId} onChange={e => setCatId(e.target.value)}
            className="w-full h-9 px-2 rounded-lg bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors cursor-pointer"
            style={{ border: `1.5px solid var(--color-border)`, borderLeftWidth: 6, borderLeftColor: cat?.color ?? '#4F46E5' }}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        {/* Submit */}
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

export default function PrestationsPage() {
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [editing, setEditing] = useState<AdminPrestation | null>(null)
  const [confirmDel, setConfirmDel] = useState<AdminPrestation | null>(null)
  const [prestas, setPrestas] = useState<AdminPrestation[]>([...ADMIN_PRESTATIONS])
  const [categories] = useState<PrestaCategory[]>([...PRESTA_CATEGORIES])

  const filtered = useMemo(() => prestas.filter(p => {
    if (catFilter !== 'all' && p.catId !== catFilter) return false
    if (!query.trim()) return true
    return p.label.toLowerCase().includes(query.toLowerCase())
  }), [prestas, query, catFilter])

  const grouped = useMemo(() => {
    const g: Record<string, AdminPrestation[]> = {}
    filtered.forEach(p => { (g[p.catId] = g[p.catId] || []).push(p) })
    return g
  }, [filtered])

  const onCreate = (p: AdminPrestation) => setPrestas(prev => [p, ...prev])
  const onDelete = (id: string) => { setPrestas(prev => prev.filter(p => p.id !== id)); setConfirmDel(null) }
  const onSave = (p: AdminPrestation) => {
    if (p.id && prestas.find(x => x.id === p.id)) {
      setPrestas(prev => prev.map(x => x.id === p.id ? p : x))
    } else {
      setPrestas(prev => [{ ...p, id: 'pr' + Date.now() }, ...prev])
    }
    setEditing(null)
  }

  return (
    <>
      {/* Header */}
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Prestations</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {prestas.filter(p => p.active).length} actives · {prestas.length} total
          </span>
        </div>
        <div className="flex gap-2 items-center mt-3.5 flex-wrap">
          <div className="relative flex-1 min-w-[240px] max-w-[320px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Recherche prestation…"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors" />
          </div>
          <span className="text-[12px] text-(--color-text-faint) font-semibold">Catégorie :</span>
          <button onClick={() => setCatFilter('all')} className={cn(
            'px-3 py-1.5 rounded-md text-[12px] font-semibold border-none cursor-pointer transition-colors',
            catFilter === 'all' ? 'bg-(--color-surface) text-(--color-text) shadow-sm' : 'bg-transparent text-(--color-text-muted) hover:text-(--color-text)',
          )}>Toutes</button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setCatFilter(c.id)} className="px-3 py-1.5 rounded-md text-[12px] font-semibold border-none cursor-pointer transition-colors inline-flex items-center gap-1.5"
              style={catFilter === c.id ? { background: c.color + '22', color: c.color, boxShadow: `inset 0 0 0 1.5px ${c.color}66` } : { background: 'transparent', color: 'var(--color-text-muted)' }}>
              <span className="w-2 h-2 rounded-full" style={{ background: c.color }} />{c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreate categories={categories} onCreate={onCreate} />

        {Object.entries(grouped).map(([catId, items]) => {
          const cat = categories.find(c => c.id === catId)
          if (!cat) return null
          return (
            <div key={catId} className="mb-5">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: cat.color }} />
                <h2 className="text-[14px] font-bold text-(--color-text) tracking-tight m-0">{cat.label}</h2>
                <span className="text-[12px] text-(--color-text-muted)">{items.length} prestation{items.length > 1 ? 's' : ''}</span>
              </div>
              <div className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {items.map(p => {
                  const Ico = ICON_MAP[p.icon]
                  return (
                    <div
                      key={p.id}
                      className="bg-(--color-surface) rounded-xl p-3.5 border border-(--color-border) flex items-center gap-3 transition-[border-color] hover:border-(--color-primary)/40"
                      style={{ opacity: p.active ? 1 : 0.5 }}
                    >
                      <div className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0" style={{ background: cat.color + '22', color: cat.color }}>
                        {Ico && <Ico size={20} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-semibold text-(--color-text)">{p.label}</div>
                        <div className="flex gap-1.5 mt-1 items-center flex-wrap">
                          {p.context.map(c => (
                            <span key={c} className="px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-(--color-surface-alt) text-(--color-text-muted)">
                              {c === 'maraude' ? 'Maraude' : 'Centre'}
                            </span>
                          ))}
                          <span className="text-[11px] text-(--color-text-faint) tabular-nums">· {p.uses} usages</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Switch value={p.active} onChange={() => setPrestas(prev => prev.map(x => x.id === p.id ? { ...x, active: !x.active } : x))} />
                        <button onClick={() => setEditing(p)} title="Modifier"
                          className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors ml-1.5">
                          <Settings size={14} />
                        </button>
                        <button onClick={() => setConfirmDel(p)} title="Supprimer"
                          className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

        {Object.keys(grouped).length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Aucune prestation ne correspond aux filtres.</div>
        )}
      </div>

      {editing !== null && (
        <PrestaDrawer presta={editing} onClose={() => setEditing(null)} onSave={onSave} categories={categories} />
      )}

      {confirmDel && (
        <ConfirmDialog
          title="Supprimer la prestation"
          body={<>Supprimer définitivement <b>{confirmDel.label}</b> ? Les usages historiques ({confirmDel.uses}) seront conservés mais cette prestation ne sera plus proposée.</>}
          confirmLabel="Supprimer"
          danger
          onCancel={() => setConfirmDel(null)}
          onConfirm={() => onDelete(confirmDel.id)}
        />
      )}
    </>
  )
}
