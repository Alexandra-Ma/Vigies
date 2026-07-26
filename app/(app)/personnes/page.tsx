import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchParamInput } from '@/components/ui/SearchParamInput'
import { personLabel, initialsOf } from '@/lib/person'
import { SEXE_LABELS_SHORT, ORIGINE_LABELS } from '@/lib/labels'
import { listPersons, searchPersons } from '@/lib/services/person.service'

type PersonRow = Awaited<ReturnType<typeof listPersons>>[number]

function demogLine(p: PersonRow): string {
  return [
    p.sexe ? SEXE_LABELS_SHORT[p.sexe] : null,
    p.tranche_age?.label ?? null,
    p.origine ? ORIGINE_LABELS[p.origine] : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

export default async function PersonnesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const persons = q?.trim() ? await searchPersons(q) : await listPersons()

  return (
    <>
      <PageHeader title="Personnes" subtitle={`${persons.length} personne${persons.length !== 1 ? 's' : ''}`} />

      <SearchParamInput placeholder="Rechercher par alias, prénom, nom…" />

      {persons.length === 0 ? (
        <EmptyState title={q ? 'Aucun résultat pour cette recherche' : 'Aucune personne dans la base'} />
      ) : (
        <div className="space-y-2">
          {persons.map((p) => {
            const label = personLabel(p)
            const demo = demogLine(p)
            return (
              <Link key={p.id} href={`/personnes/${p.id}`} className="no-underline block">
                <Card padding="md">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[15px] shrink-0">
                      {initialsOf(label)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-(--color-text)">{label}</p>
                        {demo && <span className="text-[12px] text-(--color-text-muted)">{demo}</span>}
                      </div>
                      {p.description && (
                        <p className="text-[13px] text-(--color-text-muted) mt-0.5 line-clamp-1">{p.description}</p>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
