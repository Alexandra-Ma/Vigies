'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { Drawer, DrawerFooter } from '@/components/ui/Drawer'
import { SkeletonList } from '@/components/ui/Skeleton'
import { InlineError } from '@/components/ui/InlineError'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { QuickCreateRow } from '@/components/admin/QuickCreateRow'
import { ItemActions } from '@/components/admin/ItemActions'
import { Field } from '@/components/admin/Field'
import { useCrudList } from '@/lib/hooks/useCrudList'
import { COLOR_PALETTE as PALETTE } from '@/lib/color-palette'

type Categorie = { id: string; label: string; color: string; _count: { prestations: number } }

function CategoryDrawer({ cat, onClose, onSave }: {
  cat: Categorie
  onClose: () => void
  onSave: (data: { label: string; color: string }) => Promise<string | null>
}) {
  const [label, setLabel] = useState(cat.label)
  const [color, setColor] = useState(cat.color || PALETTE[0])
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!label.trim()) return
    setSaving(true)
    setError(null)
    const err = await onSave({ label: label.trim(), color })
    setSaving(false)
    if (err) setError(err)
    else onClose()
  }

  return (
    <Drawer
      onClose={onClose}
      overline="Catégorie"
      title={label || 'Sans nom'}
      footer={<DrawerFooter onCancel={onClose} onSubmit={submit} disabled={!label.trim()} loading={saving} />}
    >
      <Field label="Nom de la catégorie">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="ex. Hygiène"
          className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
        />
      </Field>

      <Field label="Couleur d'identification" hint="Utilisée dans les filtres, statistiques et l'app mobile">
        <ColorPicker value={color} onChange={setColor} />
        <div className="mt-2 px-3 py-2.5 rounded-lg inline-flex items-center gap-2 text-[13px] font-semibold" style={{ background: color + '15', color }}>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
          Aperçu — {label || 'Catégorie'}
        </div>
      </Field>

      <InlineError message={error} />
    </Drawer>
  )
}

export default function CategoriesPage() {
  const crud = useCrudList<Categorie>({ endpoint: '/api/prestation-categories' })
  const [editing, setEditing] = useState<Categorie | null>(null)

  const withZeroCount = (c: Categorie): Categorie => ({ ...c, _count: c._count ?? { prestations: 0 } })

  return (
    <>
      <AdminPageHeader
        title="Catégories"
        count={`${crud.items.length} catégories de prestations`}
        description={<>Les catégories regroupent les prestations (ex : « Douche », « Laverie » et « Kit hygiène » sont dans <em>Hygiène</em>). Elles servent aux statistiques, aux filtres et à la coloration.</>}
      />

      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreateRow
          title="Créer rapidement une catégorie"
          placeholder="ex. Hygiène, Médical…"
          hint="Nom · couleur"
          withColor
          onCreate={(label, color) => crud.create({ label, color }, { transform: withZeroCount })}
        />

        {crud.loading ? (
          <SkeletonList count={4} itemClassName="h-16" />
        ) : (
          <>
            <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden mb-6">
              {crud.items.map((c, i) => (
                <div key={c.id} className={cn('flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--color-surface-alt)', i < crud.items.length - 1 && 'border-b border-(--color-border)')}>
                  <div className="w-[42px] h-[42px] rounded-xl flex items-center justify-center shrink-0" style={{ background: c.color + '22' }}>
                    <div className="w-[18px] h-[18px] rounded-[5px]" style={{ background: c.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-(--color-text)">{c.label}</div>
                    <div className="text-[12px] text-(--color-text-muted) mt-0.5">
                      {c._count.prestations} prestation{c._count.prestations !== 1 ? 's' : ''} associée{c._count.prestations !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-md bg-(--color-surface-alt) font-mono text-[12px] text-(--color-text) font-semibold">{c.color}</div>
                  <ItemActions onEdit={() => setEditing(c)} onDelete={() => crud.deletion.request(c)} />
                </div>
              ))}
            </div>

            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-2.5">Aperçu — comment les catégories apparaissent dans l&apos;app</div>
            <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) p-4">
              <div className="text-[12px] text-(--color-text-muted) mb-3">Sélection de prestations dans le formulaire mobile :</div>
              <div className="flex gap-1.5 flex-wrap">
                {crud.items.map((c) => (
                  <span key={c.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold border" style={{ background: c.color + '18', color: c.color, borderColor: c.color + '33' }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />{c.label}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {editing && (
        <CategoryDrawer
          cat={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => crud.update(editing.id, data, { transform: (u) => ({ ...u, _count: editing._count }) })}
        />
      )}

      {crud.deletion.pending && (
        <ConfirmDialog
          title="Supprimer la catégorie"
          body={
            crud.deletion.pending._count.prestations > 0
              ? <>Cette catégorie contient <b>{crud.deletion.pending._count.prestations}</b> prestation{crud.deletion.pending._count.prestations > 1 ? 's' : ''}. Réassignez-les à une autre catégorie avant de pouvoir supprimer <b>{crud.deletion.pending.label}</b>.</>
              : <>Supprimer définitivement <b>{crud.deletion.pending.label}</b> ? Cette action est irréversible.</>
          }
          error={crud.deletion.error}
          confirmLabel="Supprimer"
          onCancel={crud.deletion.cancel}
          onConfirm={crud.deletion.confirm}
        />
      )}
    </>
  )
}
