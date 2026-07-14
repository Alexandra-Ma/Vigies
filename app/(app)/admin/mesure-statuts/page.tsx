'use client'
import { useEffect, useState } from 'react'
import { Plus, X, Check, Settings, Flag, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

type Statut = {
  id: string
  label: string
  color: string | null
  sort_order: number
  is_default: boolean
  is_terminal: boolean
  is_published: boolean
  _count: { accompagnements: number }
}

function StatutDrawer({ statut, onClose, onSave }: {
  statut: Statut | Partial<Statut>
  onClose: () => void
  onSave: (s: Partial<Statut>) => void
}) {
  const isNew = !statut.id
  const [form, setForm] = useState<Partial<Statut>>({ label: '', color: PALETTE[0], is_default: false, is_terminal: false, is_published: true, ...statut })

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-full max-w-105 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouveau statut de mesure' : 'Statut de mesure'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{form.label || 'Sans nom'}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom du statut</label>
            <input value={form.label ?? ''} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="ex. En cours"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Couleur d&apos;identification</label>
            <ColorPicker value={form.color ?? PALETTE[0]} onChange={c => setForm(f => ({ ...f, color: c }))} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Ordre d&apos;affichage</label>
            <input type="number" value={form.sort_order ?? 0} onChange={e => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))}
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors w-28" />
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Statut par défaut</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Appliqué à l&apos;engagement d&apos;une mesure. Tant qu&apos;une mesure garde ce statut (sans note), elle reste retirable.</div>
            </div>
            <Switch value={!!form.is_default} onChange={v => setForm(f => ({ ...f, is_default: v }))} />
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Statut terminal</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Marque la mesure comme aboutie (affiche une coche).</div>
            </div>
            <Switch value={!!form.is_terminal} onChange={v => setForm(f => ({ ...f, is_terminal: v }))} />
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Publié</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Un statut non publié n&apos;apparaît plus dans les suivis.</div>
            </div>
            <Switch value={form.is_published ?? true} onChange={v => setForm(f => ({ ...f, is_published: v }))} />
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
        <div className="text-[13px] font-bold text-(--color-text)">Ajouter un statut</div>
      </div>
      <div className="grid gap-2.5 items-start" style={{ gridTemplateColumns: '1.4fr 2fr auto' }}>
        <div>
          <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">Nom</div>
          <input value={label} onChange={e => setLabel(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="ex. En attente"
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

export default function MesureStatutsPage() {
  const [items, setItems] = useState<Statut[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Statut | Partial<Statut> | null>(null)
  const [confirmDel, setConfirmDel] = useState<Statut | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const sortItems = (arr: Statut[]) => [...arr].sort((a, b) => a.sort_order - b.sort_order)

  useEffect(() => {
    fetch('/api/mesure-statuts')
      .then(r => r.json())
      .then((data: Statut[]) => setItems(sortItems(data)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const onCreate = async (label: string, color: string) => {
    const res = await fetch('/api/mesure-statuts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, color, sort_order: items.length }),
    })
    if (!res.ok) return
    const created = await res.json()
    setItems(prev => sortItems([...prev, created]))
  }

  const onSave = async (data: Partial<Statut>) => {
    if (data.id) {
      const res = await fetch(`/api/mesure-statuts/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: data.label, color: data.color, sort_order: data.sort_order,
          is_default: data.is_default, is_terminal: data.is_terminal, is_published: data.is_published,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        // Un seul défaut : reflète le déclassement des autres côté client.
        setItems(prev => sortItems(prev.map(x =>
          x.id === updated.id ? { ...x, ...updated }
            : (updated.is_default ? { ...x, is_default: false } : x),
        )))
      }
    } else {
      const res = await fetch('/api/mesure-statuts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        const created = await res.json()
        setItems(prev => sortItems([...prev.map(x => created.is_default ? { ...x, is_default: false } : x), created]))
      }
    }
    setEditing(null)
  }

  const togglePublished = async (item: Statut) => {
    setItems(prev => prev.map(x => x.id === item.id ? { ...x, is_published: !x.is_published } : x))
    const res = await fetch(`/api/mesure-statuts/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_published: !item.is_published }),
    })
    if (!res.ok) setItems(prev => prev.map(x => x.id === item.id ? { ...x, is_published: item.is_published } : x))
  }

  const onDelete = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`/api/mesure-statuts/${id}`, { method: 'DELETE' })
    if (res.status === 204) {
      setItems(prev => prev.filter(x => x.id !== id))
      setConfirmDel(null)
      return
    }
    const data = await res.json().catch(() => null)
    setDeleteError(data?.error ?? 'Suppression impossible.')
  }

  return (
    <>
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Statuts de mesure</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {items.filter(i => i.is_published).length} publiés · {items.length} total
          </span>
        </div>
        <p className="text-[12px] text-(--color-text-muted) mt-2 leading-snug m-0">
          États d&apos;avancement des mesures d&apos;accompagnement (ex : <em>Engagée</em>, <em>En cours</em>, <em>Terminée</em>). Le statut <b>par défaut</b> est appliqué à l&apos;engagement ; un statut <b>terminal</b> marque la mesure comme aboutie.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreate onCreate={onCreate} />

        {loading && <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>}

        {!loading && items.length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Aucun statut pour l&apos;instant.</div>
        )}

        {!loading && items.length > 0 && (
          <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden">
            {items.map((item, i) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--color-surface-alt)',
                  i < items.length - 1 && 'border-b border-(--color-border)',
                )}
                style={{ opacity: item.is_published ? 1 : 0.6 }}
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: item.color ?? 'var(--color-text-muted)' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-semibold text-(--color-text)">{item.label}</span>
                    {item.is_default && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-(--color-primary-soft) text-(--color-primary)">
                        <Flag size={10} />Par défaut
                      </span>
                    )}
                    {item.is_terminal && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-(--color-success-soft) text-(--color-success)">
                        <CheckCircle2 size={10} />Terminal
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-(--color-text-muted) mt-0.5">
                    {item._count.accompagnements} accompagnement{item._count.accompagnements !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Switch value={item.is_published} onChange={() => togglePublished(item)} />
                  <button onClick={() => setEditing(item)} title="Modifier"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors ml-1.5">
                    <Settings size={14} />
                  </button>
                  <button onClick={() => { setDeleteError(null); setConfirmDel(item) }} title="Supprimer"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors">
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing !== null && (
        <StatutDrawer statut={editing} onClose={() => setEditing(null)} onSave={onSave} />
      )}

      {confirmDel && (
        <ConfirmDialog
          title="Supprimer le statut"
          body={
            confirmDel._count.accompagnements > 0
              ? <>Ce statut est utilisé par <b>{confirmDel._count.accompagnements}</b> accompagnement{confirmDel._count.accompagnements > 1 ? 's' : ''}. Dépubliez-le plutôt que de le supprimer.</>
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
