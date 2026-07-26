'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type TypeMaraude = SimpleRefItem & { _count: { suivis: number } }

export default function TypesMaraudePage() {
  return (
    <ReferentielListPage<TypeMaraude>
      title="Types de maraude"
      description="Liste des types de maraude proposés dans le contexte d'un suivi (ex. Jeunes maraude mixte, EMR)."
      apiBase="/api/types-maraude"
      quickCreatePlaceholder="ex. EMR"
      usageCount={item => item._count.suivis}
      usageNoun={n => `${n} suivi${n !== 1 ? 's' : ''} associé${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Ce type de maraude est utilisé par <b>{n}</b> suivi{n > 1 ? 's' : ''}. Archivez-le plutôt que de le supprimer.</>
      )}
    />
  )
}
