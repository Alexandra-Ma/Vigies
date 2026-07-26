'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type TrancheAge = SimpleRefItem & { _count: { persons: number; suivi_personnes: number } }

export default function TranchesAgePage() {
  return (
    <ReferentielListPage<TrancheAge>
      title="Tranches d'âge"
      description="Liste des tranches d'âge proposées à la saisie pour une personne ou un suivi."
      apiBase="/api/tranches-age"
      quickCreatePlaceholder="ex. 25-36 ans"
      usageCount={item => item._count.persons + item._count.suivi_personnes}
      usageNoun={n => `${n} personne${n !== 1 ? 's' : ''} associée${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Cette tranche d&apos;âge est utilisée par <b>{n}</b> personne{n > 1 ? 's' : ''}. Archivez-la plutôt que de la supprimer.</>
      )}
    />
  )
}
