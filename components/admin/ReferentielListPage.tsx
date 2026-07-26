'use client'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Drawer, DrawerFooter } from '@/components/ui/Drawer'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonList } from '@/components/ui/Skeleton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { QuickCreateRow } from '@/components/admin/QuickCreateRow'
import { ItemActions } from '@/components/admin/ItemActions'
import { apiGet, apiPost, apiPatch, apiDelete, getErrorMessage } from '@/lib/api/http'

export type SimpleRefItem = { id: string; label: string; archived: boolean }

function EditDrawer<T extends SimpleRefItem>({ item, onClose, onSave }: {
  item: T
  onClose: () => void
  onSave: (data: { label: string; archived: boolean }) => void
}) {
  const [label, setLabel] = useState(item.label)
  const [archived, setArchived] = useState(item.archived)

  return (
    <Drawer
      onClose={onClose}
      overline="Modifier"
      title={item.label}
      footer={
        <DrawerFooter
          onCancel={onClose}
          onSubmit={() => label.trim() && onSave({ label: label.trim(), archived })}
          disabled={!label.trim()}
        />
      }
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-[12px] font-semibold text-(--color-text)">Nom</label>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
        />
      </div>

      <div className="p-3 bg-(--color-surface) rounded-xl border border-(--color-border) flex items-center gap-3">
        <div className="flex-1">
          <div className="text-[13px] font-semibold text-(--color-text)">Activer cet item</div>
          <div className="text-[11px] text-(--color-text-muted) mt-0.5">Un item désactivé n&apos;apparaît plus dans les formulaires de saisie</div>
        </div>
        <Switch value={!archived} onChange={(v) => setArchived(!v)} />
      </div>
    </Drawer>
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
    let cancelled = false
    apiGet<T[]>(apiBase)
      .then((d) => { if (!cancelled) setItems(d) })
      .catch(() => { if (!cancelled) setItems([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [apiBase])

  const onCreate = async (label: string): Promise<string | null> => {
    try {
      const created = await apiPost<T>(apiBase, { label })
      setItems((prev) => [...prev, created])
      return null
    } catch (e) {
      return getErrorMessage(e)
    }
  }

  const onSave = async (data: { label: string; archived: boolean }) => {
    if (!editing) return
    try {
      const updated = await apiPatch<T>(`${apiBase}/${editing.id}`, data)
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    } catch {
      /* conservé silencieux : l'édition reste ouverte via le drawer */
    }
    setEditing(null)
  }

  const toggleArchived = async (item: T) => {
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, archived: !x.archived } : x)))
    try {
      await apiPatch(`${apiBase}/${item.id}`, { archived: !item.archived })
    } catch {
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, archived: item.archived } : x)))
    }
  }

  const onDelete = async (id: string) => {
    setDeleteError(null)
    try {
      await apiDelete(`${apiBase}/${id}`)
      setItems((prev) => prev.filter((x) => x.id !== id))
      setConfirmDel(null)
    } catch (e) {
      setDeleteError(getErrorMessage(e))
    }
  }

  return (
    <>
      <AdminPageHeader
        title={title}
        count={`${items.filter((i) => !i.archived).length} actifs · ${items.length} total`}
        description={description}
      />

      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreateRow title="Ajouter rapidement" placeholder={quickCreatePlaceholder} onCreate={onCreate} />

        {loading && <SkeletonList count={4} itemClassName="h-14" />}

        {!loading && items.length === 0 && (
          <EmptyState title="Aucun item pour l'instant." />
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
                    <ItemActions
                      onEdit={() => setEditing(item)}
                      onDelete={() => { setDeleteError(null); setConfirmDel(item) }}
                    />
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
