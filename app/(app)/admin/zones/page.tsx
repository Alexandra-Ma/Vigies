'use client'
import { ReferentielListPage, type SimpleRefItem } from '@/components/admin/ReferentielListPage'

type Zone = SimpleRefItem & { _count: { situations_initiales: number; maraudes: number; rencontres: number } }

export default function ZonesPage() {
  return (
    <ReferentielListPage<Zone>
      title="Zones"
      description="Liste des zones utilisées pour les maraudes, les rencontres et les zones de stationnement. Les agents peuvent en ajouter de nouvelles directement depuis les formulaires de saisie."
      apiBase="/api/zones"
      quickCreatePlaceholder="ex. Perpignan Nord"
      usageCount={item => item._count.situations_initiales + item._count.maraudes + item._count.rencontres}
      usageNoun={n => `${n} élément${n !== 1 ? 's' : ''} associé${n !== 1 ? 's' : ''}`}
      deleteBlockedBody={(item, n) => (
        <>Cette zone est utilisée par <b>{n}</b> élément{n > 1 ? 's' : ''}. Archivez-la plutôt que de la supprimer.</>
      )}
    />
  )
}
