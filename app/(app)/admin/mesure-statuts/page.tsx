'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Flag, CheckCircle2 } from 'lucide-react'
import { Switch } from '@/components/ui/Switch'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { Drawer, DrawerFooter } from '@/components/ui/Drawer'
import { SkeletonList } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { InlineError } from '@/components/ui/InlineError'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { QuickCreateRow } from '@/components/admin/QuickCreateRow'
import { ItemActions } from '@/components/admin/ItemActions'
import { Field } from '@/components/admin/Field'
import { SwitchField } from '@/components/admin/SwitchField'
import { useCrudList } from '@/lib/hooks/useCrudList'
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

type StatutForm = Pick<Statut, 'label' | 'color' | 'sort_order' | 'is_default' | 'is_terminal' | 'is_published'>

function StatutDrawer({ statut, onClose, onSave }: {
  statut: Statut
  onClose: () => void
  onSave: (data: StatutForm) => Promise<string | null>
}) {
  const [form, setForm] = useState<StatutForm>({
    label: statut.label, color: statut.color, sort_order: statut.sort_order,
    is_default: statut.is_default, is_terminal: statut.is_terminal, is_published: statut.is_published,
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof StatutForm>(key: K, v: StatutForm[K]) => setForm((f) => ({ ...f, [key]: v }))

  const submit = async () => {
    if (!form.label.trim()) return
    setSaving(true)
    setError(null)
    const err = await onSave({ ...form, label: form.label.trim() })
    setSaving(false)
    if (err) setError(err)
    else onClose()
  }

  return (
    <Drawer
      onClose={onClose}
      overline="Statut de mesure"
      title={form.label || 'Sans nom'}
      footer={<DrawerFooter onCancel={onClose} onSubmit={submit} disabled={!form.label.trim()} loading={saving} />}
    >
      <Field label="Nom du statut">
        <input value={form.label} onChange={(e) => set('label', e.target.value)} placeholder="ex. En cours"
          className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors" />
      </Field>
      <Field label="Couleur d'identification">
        <ColorPicker value={form.color ?? PALETTE[0]} onChange={(c) => set('color', c)} />
      </Field>
      <Field label="Ordre d'affichage">
        <input type="number" value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))}
          className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors w-28" />
      </Field>
      <SwitchField label="Statut par défaut" hint="Appliqué à l'engagement d'une mesure. Tant qu'une mesure garde ce statut (sans note), elle reste retirable." value={form.is_default} onChange={(v) => set('is_default', v)} />
      <SwitchField label="Statut terminal" hint="Marque la mesure comme aboutie (affiche une coche)." value={form.is_terminal} onChange={(v) => set('is_terminal', v)} />
      <SwitchField label="Publié" hint="Un statut non publié n'apparaît plus dans les suivis." value={form.is_published} onChange={(v) => set('is_published', v)} />
      <InlineError message={error} />
    </Drawer>
  )
}

const clearOtherDefaults = (x: Statut, u: Statut): Statut => (u.is_default ? { ...x, is_default: false } : x)

export default function MesureStatutsPage() {
  const crud = useCrudList<Statut>({ endpoint: '/api/mesure-statuts', sort: (a, b) => a.sort_order - b.sort_order })
  const [editing, setEditing] = useState<Statut | null>(null)
  const published = crud.items.filter((i) => i.is_published).length

  return (
    <>
      <AdminPageHeader
        title="Statuts de mesure"
        count={`${published} publiés · ${crud.items.length} total`}
        description={<>États d&apos;avancement des mesures d&apos;accompagnement (ex : <em>Engagée</em>, <em>En cours</em>, <em>Terminée</em>). Le statut <b>par défaut</b> est appliqué à l&apos;engagement ; un statut <b>terminal</b> marque la mesure comme aboutie.</>}
      />

      <div className="flex-1 overflow-y-auto px-7 py-4">
        <QuickCreateRow
          title="Ajouter un statut"
          placeholder="ex. En attente"
          hint="Nom · couleur"
          withColor
          onCreate={(label, color) => crud.create({ label, color, sort_order: crud.items.length })}
        />

        {crud.loading ? (
          <SkeletonList count={4} itemClassName="h-14" />
        ) : crud.items.length === 0 ? (
          <EmptyState title="Aucun statut pour l'instant." />
        ) : (
          <div className="bg-(--color-surface) rounded-2xl border border-(--color-border) overflow-hidden">
            {crud.items.map((item, i) => (
              <div key={item.id} className={cn('flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--color-surface-alt)', i < crud.items.length - 1 && 'border-b border-(--color-border)')} style={{ opacity: item.is_published ? 1 : 0.6 }}>
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: item.color ?? 'var(--color-text-muted)' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px] font-semibold text-(--color-text)">{item.label}</span>
                    {item.is_default && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-(--color-primary-soft) text-(--color-primary)"><Flag size={10} />Par défaut</span>
                    )}
                    {item.is_terminal && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-(--color-success-soft) text-(--color-success)"><CheckCircle2 size={10} />Terminal</span>
                    )}
                  </div>
                  <div className="text-[12px] text-(--color-text-muted) mt-0.5">{item._count.accompagnements} accompagnement{item._count.accompagnements !== 1 ? 's' : ''}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Switch value={item.is_published} onChange={() => crud.toggle(item, 'is_published')} />
                  <ItemActions onEdit={() => setEditing(item)} onDelete={() => crud.deletion.request(item)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <StatutDrawer
          statut={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => crud.update(editing.id, data, { transform: (u) => ({ ...u, _count: editing._count }), mapOthers: clearOtherDefaults })}
        />
      )}

      {crud.deletion.pending && (
        <ConfirmDialog
          title="Supprimer le statut"
          body={
            crud.deletion.pending._count.accompagnements > 0
              ? <>Ce statut est utilisé par <b>{crud.deletion.pending._count.accompagnements}</b> accompagnement{crud.deletion.pending._count.accompagnements > 1 ? 's' : ''}. Dépubliez-le plutôt que de le supprimer.</>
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
