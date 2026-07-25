'use client'
import { useState } from 'react'
import { X, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ZoneCombobox } from '@/components/ui/ZoneCombobox'
import { ToggleChip } from '@/components/ui/ToggleChip'
import { updateRencontre } from '@/lib/api/rencontres'
import type { RencontreDTO, PrestationOption, ZoneRef } from './types'

export function RencontreEditForm({ rencontre, prestations, onSaved, onCancel }: {
  rencontre: RencontreDTO
  prestations: PrestationOption[]
  onSaved: () => void
  onCancel: () => void
}) {
  const [prestationIds, setPrestationIds] = useState<string[]>(rencontre.prestations.map((p) => p.id))
  const [observations, setObservations] = useState(rencontre.observations ?? '')
  const [zone, setZone] = useState<ZoneRef | null>(rencontre.zone)
  const [saving, setSaving] = useState(false)

  const toggle = (id: string) => setPrestationIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateRencontre(rencontre.id, {
        prestation_ids: prestationIds,
        observations: observations || undefined,
        zone_id: zone?.id || undefined,
      })
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 pt-3">
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Services fournis</p>
        <div className="flex flex-wrap gap-2">
          {prestations.map((p) => (
            <ToggleChip key={p.id} active={prestationIds.includes(p.id)} onClick={() => toggle(p.id)} size="sm">{p.label}</ToggleChip>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-1.5">Zone</p>
        <ZoneCombobox value={zone} onChange={setZone} placeholder="Zone ou adresse précise" />
      </div>
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-1.5">Observations</p>
        <textarea
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          rows={3}
          placeholder="Notes, besoins identifiés…"
          className="w-full p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors"
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" size="sm" icon={<X size={14} />} onClick={onCancel} disabled={saving}>Annuler</Button>
        <Button size="sm" icon={<Check size={14} strokeWidth={2.5} />} onClick={handleSave} disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </div>
  )
}
