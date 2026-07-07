'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type SituationFamiliale = SimpleRefItem & { _count: { situations_initiales: number } }

export default function SituationsFamilialesPage() {
  return (
    <ReferentielListPage<SituationFamiliale>
      title="Situations familiales"
      description="Liste des situations familiales proposées à la saisie de la situation initiale d'un suivi."
      apiBase="/api/situations-familiales"
      quickCreatePlaceholder="ex. Couple avec enfant"
      usageCount={item => item._count.situations_initiales}
      usageNoun={n => `${n} suivi${n !== 1 ? 's' : ''} associé${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Cette situation familiale est utilisée par <b>{n}</b> suivi{n > 1 ? 's' : ''}. Archivez-la plutôt que de la supprimer.</>
      )}
    />
  )
}
