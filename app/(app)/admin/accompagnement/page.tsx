'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus, X, Check, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { ThemeCard } from '@/components/ui/ThemeCard'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

type Theme = { id: string; label: string; color: string | null; archived: boolean; _count: { categories: number } }
type Categorie = { id: string; label: string; theme_id: string; archived: boolean; situation_finale: boolean; theme: Theme; _count: { mesures: number } }

function ThemeDrawer({ theme, onClose, onSave }: {
  theme: Theme | Partial<Theme>; onClose: () => void; onSave: (t: Partial<Theme>) => void
}) {
  const isNew = !theme.id
  const [form, setForm] = useState<Partial<Theme>>({ label: '', color: PALETTE[0], ...theme })

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-105 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? "Nouvelle catégorie d'accompagnement" : "Catégorie d'accompagnement"}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{form.label || 'Sans nom'}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom de la catégorie</label>
            <input value={form.label ?? ''} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="ex. Santé"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Couleur d'identification</label>
            <ColorPicker value={form.color ?? PALETTE[0]} onChange={c => setForm(f => ({ ...f, color: c }))} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="h-10 px-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <div className="flex-1" />
          <button onClick={() => form.label?.trim() && onSave(form)}
            className="h-10 px-4 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center gap-1.5">
            <Check size={15} />Enregistrer
          </button>
        </div>
      </div>
    </>
  )
}

function CategorieDrawer({ categorie, themes, onClose, onSave }: {
  categorie: Categorie | Partial<Categorie>; themes: Theme[]; onClose: () => void; onSave: (c: Partial<Categorie>) => void
}) {
  const isNew = !categorie.id
  const [form, setForm] = useState<Partial<Categorie>>({ label: '', theme_id: themes[0]?.id, ...categorie })

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-105 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvelle sous-catégorie' : 'Sous-catégorie'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{form.label || 'Sans nom'}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom de la sous-catégorie</label>
            <input value={form.label ?? ''} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="ex. Accès aux droits"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Catégorie d'accompagnement</label>
            <div className="grid grid-cols-2 gap-1.5">
              {themes.map(t => (
                <button key={t.id} onClick={() => setForm(f => ({ ...f, theme_id: t.id }))} className={cn(
                  'px-2.5 py-2.5 rounded-lg cursor-pointer font-[inherit] border transition-colors flex items-center gap-2 text-left',
                  form.theme_id === t.id ? '' : 'border-(--color-border) bg-(--color-surface)',
                )} style={form.theme_id === t.id ? { border: `1.5px solid ${t.color ?? PALETTE[0]}`, background: (t.color ?? PALETTE[0]) + '15' } : {}}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: t.color ?? PALETTE[0] }} />
                  <span className="text-[13px] font-semibold text-(--color-text)">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Fait partie de la situation finale</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Les mesures de cette sous-catégorie apparaissent dans la checklist de situation finale du suivi</div>
            </div>
            <Switch value={!!form.situation_finale} onChange={v => setForm(f => ({ ...f, situation_finale: v }))} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="h-10 px-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <div className="flex-1" />
          <button onClick={() => form.label?.trim() && form.theme_id && onSave(form)}
            className="h-10 px-4 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center gap-1.5">
            <Check size={15} />Enregistrer
          </button>
        </div>
      </div>
    </>
  )
}

function QuickCreateTheme({ onCreate }: { onCreate: (label: string, color: string) => void }) {
  const [label, setLabel] = useState('')
  const [color, setColor] = useState(PALETTE[0])
  const can = label.trim().length > 0

  const submit = () => {
    if (!can) return
    onCreate(label.trim(), color)
    setLabel(''); setColor(PALETTE[0])
  }

  return (
    <div className="bg-(--color-surface) rounded-xl border-2 border-dashed border-(--color-border) p-3.5 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Plus size={15} className="text-(--color-primary)" />
        <div className="text-[13px] font-bold text-(--color-text)">Créer rapidement une catégorie d'accompagnement</div>
        <div className="flex-1" />
        <div className="text-[11px] text-(--color-text-faint)">Nom · couleur</div>
      </div>
      <div className="grid gap-2.5 items-start" style={{ gridTemplateColumns: '1.4fr 2fr auto' }}>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Nom</div>
          <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ex. Santé, Logement…"
            className="w-full h-9 px-3 rounded-lg bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
            style={{ border: `1.5px solid var(--color-border)`, borderLeftWidth: 6, borderLeftColor: color }} />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Couleur</div>
          <ColorPicker value={color} onChange={setColor} />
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

function QuickAddCategorie({ theme, onCreate }: { theme: Theme; onCreate: (label: string, theme_id: string) => void }) {
  const [label, setLabel] = useState('')
  const submit = () => {
    if (!label.trim()) return
    onCreate(label.trim(), theme.id)
    setLabel('')
  }
  return (
    <div className="flex items-center gap-2 px-4 py-2.5">
      <div className="w-2.5 shrink-0" />
      <Plus size={13} className="text-(--color-text-faint) shrink-0" />
      <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
        placeholder="Ajouter une sous-catégorie…"
        className="flex-1 h-8 px-2.5 rounded-lg border border-dashed border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors" />
      <button onClick={submit} disabled={!label.trim()} className={cn(
        'h-8 px-3 rounded-lg border-none text-[12px] font-bold whitespace-nowrap transition-colors',
        label.trim() ? 'bg-(--color-primary) text-(--color-on-primary) cursor-pointer hover:bg-(--color-primary-hover)' : 'bg-(--color-surface-alt) text-(--color-text-faint) cursor-not-allowed',
      )}>Ajouter</button>
    </div>
  )
}

export default function AccompagnementPage() {
  const [themes, setThemes] = useState<Theme[]>([])
  const [categories, setCategories] = useState<Categorie[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTheme, setEditingTheme] = useState<Theme | Partial<Theme> | null>(null)
  const [editingCategorie, setEditingCategorie] = useState<Categorie | Partial<Categorie> | null>(null)
  const [confirmDelTheme, setConfirmDelTheme] = useState<Theme | null>(null)
  const [confirmDelCategorie, setConfirmDelCategorie] = useState<Categorie | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const load = () => {
    Promise.all([
      fetch('/api/mesure-themes').then(r => r.json()),
      fetch('/api/mesure-categories').then(r => r.json()),
    ])
      .then(([t, c]) => { setThemes(t); setCategories(c) })
      .catch(() => { setThemes([]); setCategories([]) })
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const categoriesByTheme = useMemo(() => {
    const g: Record<string, Categorie[]> = {}
    categories.forEach(c => { (g[c.theme_id] = g[c.theme_id] || []).push(c) })
    return g
  }, [categories])

  const onCreateTheme = async (label: string, color: string) => {
    const res = await fetch('/api/mesure-themes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, color }),
    })
    if (!res.ok) return
    const { categories: newCats, ...theme } = await res.json()
    setThemes(prev => [...prev, theme])
    setCategories(prev => [...prev, ...newCats.map((c: Categorie) => ({ ...c, theme, _count: { mesures: 0 } }))])
  }

  const onSaveTheme = async (t: Partial<Theme>) => {
    if (t.id) {
      const res = await fetch(`/api/mesure-themes/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: t.label, color: t.color }),
      })
      if (res.ok) {
        const updated = await res.json()
        setThemes(prev => prev.map(x => x.id === updated.id ? { ...x, label: updated.label, color: updated.color } : x))
      }
    } else {
      await onCreateTheme(t.label ?? '', t.color ?? PALETTE[0])
    }
    setEditingTheme(null)
  }

  const toggleThemeArchived = async (t: Theme) => {
    setThemes(prev => prev.map(x => x.id === t.id ? { ...x, archived: !x.archived } : x))
    const res = await fetch(`/api/mesure-themes/${t.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !t.archived }),
    })
    if (!res.ok) setThemes(prev => prev.map(x => x.id === t.id ? { ...x, archived: t.archived } : x))
  }

  const onDeleteTheme = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`/api/mesure-themes/${id}`, { method: 'DELETE' })
    if (res.status === 204) {
      setThemes(prev => prev.filter(t => t.id !== id))
      setConfirmDelTheme(null)
      return
    }
    const data = await res.json().catch(() => null)
    setDeleteError(data?.error ?? 'Suppression impossible.')
  }

  const onCreateCategorie = async (label: string, theme_id: string, situation_finale = false) => {
    const res = await fetch('/api/mesure-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, theme_id, situation_finale }),
    })
    if (!res.ok) return
    const created = await res.json()
    setCategories(prev => [...prev, { ...created, _count: { mesures: 0 } }])
  }

  const onSaveCategorie = async (c: Partial<Categorie>) => {
    if (c.id) {
      const res = await fetch(`/api/mesure-categories/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: c.label, theme_id: c.theme_id, situation_finale: c.situation_finale }),
      })
      if (res.ok) {
        const updated = await res.json()
        setCategories(prev => prev.map(x => x.id === updated.id ? { ...x, label: updated.label, theme_id: updated.theme_id, situation_finale: updated.situation_finale, theme: updated.theme } : x))
      }
    } else if (c.theme_id) {
      await onCreateCategorie(c.label ?? '', c.theme_id, !!c.situation_finale)
    }
    setEditingCategorie(null)
  }

  const toggleCategorieArchived = async (c: Categorie) => {
    setCategories(prev => prev.map(x => x.id === c.id ? { ...x, archived: !x.archived } : x))
    const res = await fetch(`/api/mesure-categories/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !c.archived }),
    })
    if (!res.ok) setCategories(prev => prev.map(x => x.id === c.id ? { ...x, archived: c.archived } : x))
  }

  const onDeleteCategorie = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`/api/mesure-categories/${id}`, { method: 'DELETE' })
    if (res.status === 204) {
      setCategories(prev => prev.filter(c => c.id !== id))
      setConfirmDelCategorie(null)
      return
    }
    const data = await res.json().catch(() => null)
    setDeleteError(data?.error ?? 'Suppression impossible.')
  }

  return (
    <>
      {/* Header */}
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Accompagnement social</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {themes.length} catégorie{themes.length !== 1 ? 's' : ''} · {categories.length} sous-catégorie{categories.length !== 1 ? 's' : ''}
          </span>
        </div>
        <p className="text-[12px] text-(--color-text-muted) mt-2 leading-snug m-0">
          Les catégories d'accompagnement (ex : <em>Santé</em>, <em>Logement</em>) regroupent des sous-catégories, elles-mêmes associées aux mesures des suivis de maraude.
        </p>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreateTheme onCreate={onCreateTheme} />

        {loading && <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>}

        {!loading && themes.map(theme => {
          const cats = categoriesByTheme[theme.id] ?? []
          return (
            <ThemeCard key={theme.id} color={theme.color} label={theme.label} opacity={theme.archived ? 0.5 : 1}
              meta={<>{theme._count.categories} sous-catégorie{theme._count.categories !== 1 ? 's' : ''}</>}
              actions={
                <>
                  <Switch value={!theme.archived} onChange={() => toggleThemeArchived(theme)} />
                  <div className="flex gap-0.5 ml-1.5">
                    <button onClick={() => setEditingTheme(theme)} title="Modifier"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors">
                      <Settings size={14} />
                    </button>
                    <button onClick={() => { setDeleteError(null); setConfirmDelTheme(theme) }} title="Supprimer"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                </>
              }
            >
              {/* Sous-catégories */}
              {cats.map((c, i) => (
                <div key={c.id} className={cn(
                  'flex items-center gap-3.5 pl-9 pr-4 py-2.5 transition-colors hover:bg-(--color-surface-alt)',
                  i < cats.length - 1 && 'border-b border-(--color-border)',
                )} style={{ opacity: c.archived ? 0.5 : 1 }}>
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: theme.color ?? PALETTE[0] }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-(--color-text)">{c.label}</div>
                    <div className="text-[11px] text-(--color-text-muted) mt-0.5">
                      {c._count.mesures} mesure{c._count.mesures !== 1 ? 's' : ''} associée{c._count.mesures !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <Switch value={!c.archived} onChange={() => toggleCategorieArchived(c)} />
                  <div className="flex gap-0.5 ml-1.5">
                    <button onClick={() => setEditingCategorie(c)} title="Modifier"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors">
                      <Settings size={14} />
                    </button>
                    <button onClick={() => { setDeleteError(null); setConfirmDelCategorie(c) }} title="Supprimer"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <QuickAddCategorie theme={theme} onCreate={onCreateCategorie} />
            </ThemeCard>
          )
        })}

        {!loading && themes.length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Aucune catégorie d'accompagnement pour le moment.</div>
        )}
      </div>

      {editingTheme !== null && (
        <ThemeDrawer theme={editingTheme} onClose={() => setEditingTheme(null)} onSave={onSaveTheme} />
      )}

      {editingCategorie !== null && (
        <CategorieDrawer categorie={editingCategorie} themes={themes} onClose={() => setEditingCategorie(null)} onSave={onSaveCategorie} />
      )}

      {confirmDelTheme && (
        <ConfirmDialog
          title="Supprimer la catégorie"
          body={
            confirmDelTheme._count.categories > 0
              ? <>Cette catégorie contient <b>{confirmDelTheme._count.categories}</b> sous-catégorie{confirmDelTheme._count.categories > 1 ? 's' : ''}. Supprimez-les avant de pouvoir supprimer <b>{confirmDelTheme.label}</b>, ou archivez-la à la place.</>
              : <>Supprimer définitivement <b>{confirmDelTheme.label}</b> ? Cette action est irréversible.</>
          }
          error={deleteError}
          confirmLabel="Supprimer"
          onCancel={() => { setConfirmDelTheme(null); setDeleteError(null) }}
          onConfirm={() => onDeleteTheme(confirmDelTheme.id)}
        />
      )}

      {confirmDelCategorie && (
        <ConfirmDialog
          title="Supprimer la sous-catégorie"
          body={
            confirmDelCategorie._count.mesures > 0
              ? <>Cette sous-catégorie contient <b>{confirmDelCategorie._count.mesures}</b> mesure{confirmDelCategorie._count.mesures > 1 ? 's' : ''}. Supprimez-les avant de pouvoir supprimer <b>{confirmDelCategorie.label}</b>, ou archivez-la à la place.</>
              : <>Supprimer définitivement <b>{confirmDelCategorie.label}</b> ? Cette action est irréversible.</>
          }
          error={deleteError}
          confirmLabel="Supprimer"
          onCancel={() => { setConfirmDelCategorie(null); setDeleteError(null) }}
          onConfirm={() => onDeleteCategorie(confirmDelCategorie.id)}
        />
      )}
    </>
  )
}
