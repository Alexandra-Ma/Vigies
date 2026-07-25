import { notFound } from 'next/navigation'
import { Clock, Users, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { BackLink } from '@/components/ui/BackLink'
import { KpiStat } from '@/components/ui/KpiStat'
import { MaraudeToggleButton } from '@/components/maraude/MaraudeToggleButton'
import { RencontresSection } from '@/components/maraude/RencontresSection'
import type { MaraudeDTO, MaraudePerson } from '@/components/maraude/types'
import { formatDate, formatTime, durationLabel } from '@/lib/format'
import { getMaraudeById } from '@/lib/services/maraude.service'
import { listPrestations } from '@/lib/services/prestation.service'
import { listTypesMaraudeActifs } from '@/lib/services/referentiel.service'
import { AppError } from '@/lib/errors'

type RawPerson = { id: string; alias: string | null; first_name: string | null; last_name: string | null; sexe: string | null; tranche_age_id: string | null; origine: string | null }
const toPerson = (p: RawPerson): MaraudePerson => ({
  id: p.id, alias: p.alias, first_name: p.first_name, last_name: p.last_name, sexe: p.sexe, tranche_age_id: p.tranche_age_id, origine: p.origine,
})

export default async function MaraudeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let raw: Awaited<ReturnType<typeof getMaraudeById>>
  try {
    raw = await getMaraudeById(id)
  } catch (e) {
    if (e instanceof AppError && e.statusCode === 404) notFound()
    throw e
  }

  const [prestations, typesMaraude] = await Promise.all([
    listPrestations({ context: 'maraude', active: true }),
    listTypesMaraudeActifs(),
  ])

  const maraude: MaraudeDTO = {
    id: raw.id,
    date: raw.date.toISOString(),
    start_time: raw.start_time ? raw.start_time.toISOString() : null,
    end_time: raw.end_time ? raw.end_time.toISOString() : null,
    zone: raw.zone ? { id: raw.zone.id, label: raw.zone.label } : null,
    team_members: raw.team_members,
    rencontres: raw.rencontres.map((r) => ({
      id: r.id,
      zone: r.zone ? { id: r.zone.id, label: r.zone.label } : null,
      prestations: r.prestations.map((p) => ({ id: p.id, label: p.label })),
      observations: r.observations,
      personnes: r.personnes.map((rp) => ({ person_id: rp.person_id, person: toPerson(rp.person) })),
    })),
    suivis: raw.suivis.map((s) => ({ id: s.id, rencontre_id: s.rencontre_id })),
    active_suivis_by_person: raw.active_suivis_by_person,
  }

  const duree = durationLabel(maraude.start_time, maraude.end_time)

  return (
    <>
      <BackLink href="/maraudes" className="mb-6">Retour aux maraudes</BackLink>

      <Card padding="md" className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[18px] sm:text-[20px] font-bold text-(--color-text) tracking-tight capitalize">{formatDate(maraude.date, 'full')}</h1>
          <MaraudeToggleButton id={maraude.id} ended={!!maraude.end_time} />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[13px] text-(--color-text-muted)">
          <span className="flex items-center gap-1.5">
            <Clock size={13} />
            {formatTime(maraude.start_time)}
            {maraude.end_time ? `–${formatTime(maraude.end_time)}` : ' · en cours'}
            {duree && ` · ${duree}`}
          </span>
          {maraude.zone && <span className="flex items-center gap-1.5"><MapPin size={13} />{maraude.zone.label}</span>}
          {maraude.team_members.length > 0 && <span className="flex items-center gap-1.5"><Users size={13} />{maraude.team_members.join(', ')}</span>}
        </div>
        <div className="flex gap-4 mt-3 pt-3 border-t border-(--color-border)">
          <KpiStat value={maraude.rencontres.length} label={`rencontre${maraude.rencontres.length !== 1 ? 's' : ''}`} color="primary" size="md" />
          <KpiStat value={maraude.suivis.length} label={`suivi${maraude.suivis.length !== 1 ? 's' : ''}`} color="success" size="md" />
        </div>
      </Card>

      <RencontresSection
        maraude={maraude}
        prestations={prestations.map((p) => ({ id: p.id, label: p.label }))}
        typesMaraude={typesMaraude.map((t) => ({ id: t.id, label: t.label }))}
      />
    </>
  )
}
