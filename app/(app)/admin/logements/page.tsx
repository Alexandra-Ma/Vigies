'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type Logement = SimpleRefItem & {
  _count: { situations: number }
}

export default function LogementsPage() {
  return (
    <ReferentielListPage<Logement>
      title="Logements"
      description="Liste des types de logement proposés à la saisie (situation à l'entrée et logement à la sortie)."
      apiBase="/api/logements"
      quickCreatePlaceholder="ex. Hébergement tiers"
      usageCount={item => item._count.situations}
      usageNoun={n => `${n} situation${n !== 1 ? 's' : ''} associée${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Ce logement est utilisé par <b>{n}</b> situation{n > 1 ? 's' : ''}. Archivez-le plutôt que de le supprimer.</>
      )}
    />
  )
}
