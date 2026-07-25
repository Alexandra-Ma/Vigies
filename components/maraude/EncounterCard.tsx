'use client'
import { Users, Pencil } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { initialsOf } from '@/lib/person'
import type { Encounter, ReferentielItem } from '@/lib/types'

export function EncounterCard({ encounter: e, typesMaraude, prestationsRef, onEdit }: {
  encounter: Encounter
  typesMaraude: ReferentielItem[]
  prestationsRef: { id: string; label: string }[]
  onEdit: (e: Encounter) => void
}) {
  const isGroupe = e.personnes.length > 1
  const first = e.personnes[0]

  return (
    <Card padding="md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isGroupe ? (
            <div className="w-9 h-9 rounded-xl bg-(--color-primary-soft) flex items-center justify-center shrink-0">
              <Users size={16} className="text-(--color-primary)" />
            </div>
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[13px] shrink-0"
              style={{
                background: first.isNew ? 'var(--color-warning-soft)' : 'var(--color-primary-soft)',
                color: first.isNew ? 'var(--color-warning)' : 'var(--color-primary)',
              }}
            >
              {initialsOf(first.alias)}
            </div>
          )}
          <div>
            {isGroupe ? (
              <>
                <p className="text-[15px] font-semibold text-(--color-text)">{e.personnes.map((p) => p.alias.split(' ')[0]).join(', ')}</p>
                <p className="text-[12px] text-(--color-text-muted)">
                  {e.time} · {e.personnes.length} personnes · Suivi
                  {e.mesureType ? ` ${typesMaraude.find((t) => t.id === e.mesureType)?.label ?? ''}` : ''}
                  {e.zone ? ` · ${e.zone.label}` : ''}
                </p>
              </>
            ) : (
              <>
                <p className="text-[15px] font-semibold text-(--color-text)">{first.alias}</p>
                <p className="text-[12px] text-(--color-text-muted)">
                  {e.time}
                  {first.trancheAge ? ` · ${first.trancheAge.label}` : ''}
                  {first.sexe && first.sexe !== '?' ? ` · ${first.sexe}` : ''}
                  {e.zone ? ` · ${e.zone.label}` : ''}
                  {first.isNew ? ' · NOUVEAU' : ''}
                </p>
              </>
            )}
          </div>
        </div>
        <span className="text-[11px] font-semibold text-(--color-text-muted) flex items-center gap-1">En attente</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {e.presta.map((id) => <Badge key={id}>{prestationsRef.find((p) => p.id === id)?.label ?? id}</Badge>)}
      </div>
      {e.notes && (
        <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">« {e.notes} »</p>
      )}
      <div className="flex justify-end mt-2">
        <button onClick={() => onEdit(e)} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-text-faint) hover:text-(--color-primary) transition-colors cursor-pointer">
          <Pencil size={11} />Modifier
        </button>
      </div>
    </Card>
  )
}
