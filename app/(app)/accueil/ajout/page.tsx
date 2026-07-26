import { BackLink } from '@/components/ui/BackLink'
import { AjoutVenueForm } from '@/components/accueil/AjoutVenueForm'
import type { ObjetAccueil } from '@/components/accueil/types'
import { listPrestations } from '@/lib/services/prestation.service'
import { listTranchesAgeActives } from '@/lib/services/referentiel.service'

export default async function AjoutVenuePage() {
  const [prestations, tranchesAge] = await Promise.all([
    listPrestations({ context: 'centre', active: true }),
    listTranchesAgeActives(),
  ])
  const objetsAccueil: ObjetAccueil[] = prestations.map((p) => ({ id: p.id, label: p.label, icon: p.icon }))

  return (
    <>
      <BackLink href="/accueil" className="mb-6">Retour à la liste</BackLink>

      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Nouvelle venue</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Enregistrement d&apos;un passage au centre</p>
      </div>

      <AjoutVenueForm objetsAccueil={objetsAccueil} tranchesAge={tranchesAge.map((t) => ({ id: t.id, label: t.label }))} />
    </>
  )
}
