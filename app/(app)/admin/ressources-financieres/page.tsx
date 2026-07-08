'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type RessourceFinanciere = SimpleRefItem & {
  _count: { situations: number; situations_finales: number; suivi_personnes: number }
}

export default function RessourcesFinancieresPage() {
  return (
    <ReferentielListPage<RessourceFinanciere>
      title="Ressources financières"
      description="Liste des ressources financières proposées à la saisie (personne, situation à la sortie)."
      apiBase="/api/ressources-financieres"
      quickCreatePlaceholder="ex. RSA socle"
      usageCount={item => item._count.situations + item._count.situations_finales + item._count.suivi_personnes}
      usageNoun={n => `${n} situation${n !== 1 ? 's' : ''} associée${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Cette ressource est utilisée par <b>{n}</b> situation{n > 1 ? 's' : ''}. Archivez-la plutôt que de la supprimer.</>
      )}
    />
  )
}
