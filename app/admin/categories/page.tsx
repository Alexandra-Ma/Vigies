'use client'
import { useState, useEffect } from 'react'
import { Plus, X, Check, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

type Categorie = { id: string; label: string; color: string; _count: { prestations: number } }

function CategoryDrawer({ cat, onClose, onSave }: {
  cat: Categorie | Partial<Categorie>; onClose: () => void; onSave: (c: Partial<Categorie>) => void
}) {
  const isNew = !cat.id
  const [form, setForm] = useState<Partial<Categorie>>({ label: '', color: PALETTE[0], ...cat })

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-[420px] bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvelle catégorie' : 'Catégorie'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{form.label || 'Sans nom'}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom de la catégorie</label>
            <input value={form.label ?? ''} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="ex. Hygiène"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Couleur d'identification</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Utilisée dans les filtres, statistiques et l'app mobile</div>
            <ColorPicker value={form.color ?? PALETTE[0]} onChange={c => setForm(f => ({ ...f, color: c }))} />
            <div className="mt-2 px-3 py-2.5 rounded-lg inline-flex items-center gap-2 text-[13px] font-semibold"
              style={{ background: (form.color ?? PALETTE[0]) + '15', color: form.color ?? PALETTE[0] }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: form.color ?? PALETTE[0] }} />
              Aperçu — {form.label || 'Catégorie'}
            </div>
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

function QuickCreate({ onCreate }: { onCreate: (label: string, color: string) => void }) {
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
        <div className="text-[13px] font-bold text-(--color-text)">Créer rapidement une catégorie</div>
        <div className="flex-1" />
        <div className="text-[11px] text-(--color-text-faint)">Nom · couleur</div>
      </div>
      <div className="grid gap-2.5 items-start" style={{ gridTemplateColumns: '1.4fr 2fr auto' }}>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Nom</div>
          <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ex. Hygiène, Médical…"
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

export default function CategoriesPage() {
  const [cats, setCats] = useState<Categorie[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Categorie | Partial<Categorie> | null>(null)
  const [confirmDel, setConfirmDel] = useState<Categorie | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/prestation-categories')
      .then(r => r.json())
      .then(setCats)
      .catch(() => setCats([]))
      .finally(() => setLoading(false))
  }, [])

  const onCreate = async (label: string, color: string) => {
    const res = await fetch('/api/prestation-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, color }),
    })
    if (!res.ok) return
    const created = await res.json()
    setCats(prev => [...prev, { ...created, _count: { prestations: 0 } }])
  }

  const onSave = async (c: Partial<Categorie>) => {
    if (c.id) {
      const res = await fetch(`/api/prestation-categories/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: c.label, color: c.color }),
      })
      if (res.ok) {
        const updated = await res.json()
        setCats(prev => prev.map(x => x.id === updated.id ? { ...x, label: updated.label, color: updated.color } : x))
      }
    } else {
      const res = await fetch('/api/prestation-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: c.label, color: c.color }),
      })
      if (res.ok) {
        const created = await res.json()
        setCats(prev => [...prev, { ...created, _count: { prestations: 0 } }])
      }
    }
    setEditing(null)
  }

  const onDelete = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`/api/prestation-categories/${id}`, { method: 'DELETE' })
    if (res.status === 204) {
      setCats(prev => prev.filter(c => c.id !== id))
      setConfirmDel(null)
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
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Catégories</h1>
          <span className="text-[13px] text-(--color-text-muted)">{cats.length} catégories de prestations</span>
        </div>
        <p className="text-[12px] text-(--color-text-muted) mt-2 leading-snug m-0">
          Les catégories regroupent les prestations (ex : « Douche », « Laverie » et « Kit hygiène » sont dans <em>Hygiène</em>).
          Elles servent aux statistiques, aux filtres et à la coloration.
        </p>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreate onCreate={onCreate} />

        {loading && <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>}

        {!loading && (
          <>
            {/* Category list */}
            <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden mb-6">
              {cats.map((c, i) => (
                <div
                  key={c.id}
                  className={cn(
                    'flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--color-surface-alt)',
                    i < cats.length - 1 && 'border-b border-(--color-border)',
                  )}
                >
                  {/* Drag handle */}
                  <div className="text-[14px] text-(--color-text-faint) font-mono w-4 text-center cursor-grab select-none">⋮⋮</div>
                  {/* Color swatch */}
                  <div className="w-[42px] h-[42px] rounded-xl flex items-center justify-center shrink-0" style={{ background: c.color + '22' }}>
                    <div className="w-[18px] h-[18px] rounded-[5px]" style={{ background: c.color }} />
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-(--color-text)">{c.label}</div>
                    <div className="text-[12px] text-(--color-text-muted) mt-0.5">
                      {c._count.prestations} prestation{c._count.prestations !== 1 ? 's' : ''} associée{c._count.prestations !== 1 ? 's' : ''}
                    </div>
                  </div>
                  {/* Hex code */}
                  <div className="px-2.5 py-1 rounded-md bg-(--color-surface-alt) font-mono text-[12px] text-(--color-text) font-semibold">
                    {c.color}
                  </div>
                  {/* Actions */}
                  <div className="flex gap-0.5">
                    <button onClick={() => setEditing(c)} title="Modifier"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors">
                      <Settings size={14} />
                    </button>
                    <button onClick={() => { setDeleteError(null); setConfirmDel(c) }} title="Supprimer"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Preview */}
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-2.5">
              Aperçu — comment les catégories apparaissent dans l'app
            </div>
            <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) p-4">
              <div className="text-[12px] text-(--color-text-muted) mb-3">Sélection de prestations dans le formulaire mobile :</div>
              <div className="flex gap-1.5 flex-wrap">
                {cats.map(c => (
                  <span key={c.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold border"
                    style={{ background: c.color + '18', color: c.color, borderColor: c.color + '33' }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />{c.label}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {editing !== null && (
        <CategoryDrawer cat={editing} onClose={() => setEditing(null)} onSave={onSave} />
      )}

      {confirmDel && (
        <ConfirmDialog
          title="Supprimer la catégorie"
          body={
            confirmDel._count.prestations > 0
              ? <>Cette catégorie contient <b>{confirmDel._count.prestations}</b> prestation{confirmDel._count.prestations > 1 ? 's' : ''}. Réassignez-les à une autre catégorie avant de pouvoir supprimer <b>{confirmDel.label}</b>.</>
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
