'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus } from 'lucide-react'
import { Fab } from '@/components/ui/Fab'
import { EmptyState } from '@/components/ui/EmptyState'
import { InteractionSheet } from '@/components/maraude/InteractionSheet'
import { RencontreCard } from './RencontreCard'
import { saveEncounters } from '@/lib/api/rencontres'
import type { Encounter, ReferentielItem } from '@/lib/types'
import type { MaraudeDTO, PrestationOption } from './types'

export function RencontresSection({ maraude, prestations, typesMaraude }: {
  maraude: MaraudeDTO
  prestations: PrestationOption[]
  typesMaraude: ReferentielItem[]
}) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleAddEncounter = async (e: Omit<Encounter, 'id'>) => {
    await saveEncounters(maraude.id, [{ ...e, id: 'new' }])
    setSheetOpen(false)
    router.refresh()
  }

  return (
    <>
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Rencontres · {maraude.rencontres.length}</p>

      {maraude.rencontres.length === 0 ? (
        <EmptyState title="Aucune rencontre enregistrée" icon={<FileText size={32} className="opacity-30" />} />
      ) : (
        <div className="space-y-3">
          {maraude.rencontres.map((r) => (
            <RencontreCard
              key={r.id}
              rencontre={r}
              suivi={maraude.suivis.find((s) => s.rencontre_id === r.id)}
              maraudeId={maraude.id}
              maraudeDate={maraude.date}
              activeByPerson={maraude.active_suivis_by_person}
              prestations={prestations}
            />
          ))}
        </div>
      )}

      <Fab onClick={() => setSheetOpen(true)} ariaLabel="Ajouter une rencontre" icon={<Plus size={28} strokeWidth={2.5} />} />

      <InteractionSheet open={sheetOpen} onOpenChange={setSheetOpen} onSubmit={handleAddEncounter} typesMaraude={typesMaraude} />
    </>
  )
}
