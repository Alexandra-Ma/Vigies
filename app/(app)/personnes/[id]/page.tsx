import { notFound } from 'next/navigation'
import { BackLink } from '@/components/ui/BackLink'
import { PersonProfile } from '@/components/personne/PersonProfile'
import { HistoryTimeline } from '@/components/personne/HistoryTimeline'
import { getPersonWithHistory } from '@/lib/services/person.service'
import { listTranchesAgeActives } from '@/lib/services/referentiel.service'

export default async function PersonneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [data, tranchesAge] = await Promise.all([getPersonWithHistory(id), listTranchesAgeActives()])
  if (!data) notFound()

  const { person, history, trancheAgeLabels } = data

  return (
    <>
      <BackLink href="/personnes" className="mb-6">Retour aux personnes</BackLink>

      <PersonProfile
        person={{
          id: person.id,
          alias: person.alias,
          first_name: person.first_name,
          last_name: person.last_name,
          description: person.description,
          phone: person.phone,
          email: person.email,
          sexe: person.sexe,
          tranche_age_id: person.tranche_age_id,
          origine: person.origine,
        }}
        tranchesAge={tranchesAge.map((t) => ({ id: t.id, label: t.label }))}
      />

      <HistoryTimeline history={history} personId={person.id} trancheAgeLabels={trancheAgeLabels} />
    </>
  )
}
