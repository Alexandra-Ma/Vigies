'use client'
import { useEffect, useState } from 'react'
import { Plus, X, Check, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

export type SimpleRefItem = { id: string; label: string; archived: boolean }

function QuickCreate({ placeholder, onCreate }: { placeholder: string; onCreate: (label: string) => void }) {
  const [label, setLabel] = useState('')
  const can = label.trim().length > 0

  const submit = () => {
    if (!can) return
    onCreate(label.trim())
    setLabel('')
  }

  return (
    <div className="bg-(--color-surface) rounded-xl border-2 border-dashed border-(--color-border) p-3.5 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Plus size={15} className="text-(--color-primary)" />
        <div className="text-[13px] font-bold text-(--color-text)">Ajouter rapidement</div>
      </div>
      <div className="flex gap-2.5">
        <input
          value={label}
          onChange={e => setLabel(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder={placeholder}
          className="flex-1 h-9 px-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
        />
        <button onClick={submit} disabled={!can} className={cn(
          'h-9 px-4 rounded-lg border-none text-[13px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors',
          can ? 'bg-(--color-primary) text-(--color-on-primary) cursor-pointer hover:bg-(--color-primary-hover)' : 'bg-(--color-surface-alt) text-(--color-text-faint) cursor-not-allowed',
        )}>
          <Plus size={14} />Créer
        </button>
      </div>
    </div>
  )
}

function EditDrawer<T extends SimpleRefItem>({ item, onClose, onSave }: {
  item: T
  onClose: () => void
  onSave: (data: { label: string; archived: boolean }) => void
}) {
  const [label, setLabel] = useState(item.label)
  const [archived, setArchived] = useState(item.archived)

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-full max-w-105 bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Modifier</div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">{item.label}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom</label>
            <input value={label} onChange={e => setLabel(e.target.value)}
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
          </div>

          <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-(--color-text)">Activer cet item</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Un item désactivé n&apos;apparaît plus dans les formulaires de saisie</div>
            </div>
            <Switch value={!archived} onChange={v => setArchived(!v)} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">Annuler</button>
          <button onClick={() => label.trim() && onSave({ label: label.trim(), archived })}
            className="flex-2 h-10 rounded-xl border-none bg-(--color-primary) text-(--color-on-primary) text-sm font-bold cursor-pointer hover:bg-(--color-primary-hover) transition-colors inline-flex items-center justify-center gap-1.5">
            <Check size={15} />Enregistrer
          </button>
        </div>
      </div>
    </>
  )
}

export function ReferentielListPage<T extends SimpleRefItem>({
  title,
  description,
  apiBase,
  quickCreatePlaceholder,
  usageCount,
  usageNoun,
  deleteBlockedBody,
}: {
  title: string
  description?: string
  apiBase: string
  quickCreatePlaceholder: string
  usageCount: (item: T) => number
  usageNoun: (n: number) => string
  deleteBlockedBody: (item: T, n: number) => React.ReactNode
}) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<T | null>(null)
  const [confirmDel, setConfirmDel] = useState<T | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    fetch(apiBase)
      .then(r => r.json())
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [apiBase])

  const onCreate = async (label: string) => {
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    if (!res.ok) return
    const created = await res.json()
    setItems(prev => [...prev, created])
  }

  const onSave = async (data: { label: string; archived: boolean }) => {
    if (!editing) return
    const res = await fetch(`${apiBase}/${editing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (res.ok) {
      const updated = await res.json()
      setItems(prev => prev.map(x => x.id === updated.id ? updated : x))
    }
    setEditing(null)
  }

  const toggleArchived = async (item: T) => {
    setItems(prev => prev.map(x => x.id === item.id ? { ...x, archived: !x.archived } : x))
    const res = await fetch(`${apiBase}/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: !item.archived }),
    })
    if (!res.ok) setItems(prev => prev.map(x => x.id === item.id ? { ...x, archived: item.archived } : x))
  }

  const onDelete = async (id: string) => {
    setDeleteError(null)
    const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' })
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
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">{title}</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {items.filter(i => !i.archived).length} actifs · {items.length} total
          </span>
        </div>
        {description && (
          <p className="text-[12px] text-(--color-text-muted) mt-2 leading-snug m-0">{description}</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreate placeholder={quickCreatePlaceholder} onCreate={onCreate} />

        {loading && <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>}

        {!loading && items.length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Aucun item pour l&apos;instant.</div>
        )}

        {!loading && items.length > 0 && (
          <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden">
            {items.map((item, i) => {
              const n = usageCount(item)
              return (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--color-surface-alt)',
                    i < items.length - 1 && 'border-b border-(--color-border)',
                  )}
                  style={{ opacity: item.archived ? 0.6 : 1 }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-(--color-text)">{item.label}</div>
                    <div className="text-[12px] text-(--color-text-muted) mt-0.5">{usageNoun(n)}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Switch value={!item.archived} onChange={() => toggleArchived(item)} />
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
              )
            })}
          </div>
        )}
      </div>

      {editing && (
        <EditDrawer item={editing} onClose={() => setEditing(null)} onSave={onSave} />
      )}

      {confirmDel && (
        <ConfirmDialog
          title="Supprimer l'item"
          body={
            usageCount(confirmDel) > 0
              ? deleteBlockedBody(confirmDel, usageCount(confirmDel))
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
