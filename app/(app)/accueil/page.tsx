import { AccueilDuJour } from '@/components/accueil/AccueilDuJour'
import type { VenueItem, ObjetAccueil } from '@/components/accueil/types'
import { personLabel } from '@/lib/person'
import { getWeekStart, formatDate, formatTime } from '@/lib/format'
import { listCenterVisits } from '@/lib/services/center-visit.service'
import { listMaraudes } from '@/lib/services/maraude.service'
import { listPrestations } from '@/lib/services/prestation.service'

export default async function AccueilPage() {
  const weekStart = getWeekStart()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [weekVisits, maraudes, prestations] = await Promise.all([
    listCenterVisits({ from: weekStart }),
    listMaraudes({ take: 20 }),
    listPrestations({ context: 'centre', active: true }),
  ])

  const todayVisits = weekVisits.filter((v) => v.visit_date >= today && v.visit_date < tomorrow)
  const initialVenues: VenueItem[] = todayVisits
    .slice()
    .reverse()
    .map((v) => ({
      id: v.id,
      heure: formatTime(v.visit_date),
      personnes: v.persons.map((p) => ({ id: p.person.id, label: personLabel(p.person) })),
      motif: v.prestations.map((p) => p.label),
      notes: v.notes,
      agent: v.utilisateur ? `${v.utilisateur.prenom} ${v.utilisateur.nom[0] ?? ''}.` : 'Moi',
    }))

  const weekMaraudes = maraudes.filter((m) => m.date >= weekStart)
  const weekStats = {
    venuesCentre: weekVisits.length,
    nbMaraudes: weekMaraudes.length,
    rencontres: weekMaraudes.reduce((sum, m) => sum + m._count.rencontres, 0),
  }

  const objetsAccueil: ObjetAccueil[] = prestations.map((p) => ({ id: p.id, label: p.label, icon: p.icon }))
  const lastMaraude = maraudes[0] ?? null

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-(--color-text) tracking-tight">Accueil au centre</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">{formatDate(new Date(), 'weekday')} · journée en cours</p>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Centre · semaine</p>
          <p className="text-[26px] font-bold text-(--color-text) tabular-nums leading-none">{weekStats.venuesCentre}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">venues</p>
        </div>
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Maraudes · semaine</p>
          <p className="text-[26px] font-bold text-(--color-primary) tabular-nums leading-none">{weekStats.nbMaraudes}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">sorties</p>
        </div>
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Rencontres · semaine</p>
          <p className="text-[26px] font-bold text-(--color-primary) tabular-nums leading-none">{weekStats.rencontres}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">personnes</p>
        </div>
      </div>

      <AccueilDuJour initialVenues={initialVenues} objetsAccueil={objetsAccueil} lastMaraude={lastMaraude} />
    </>
  )
}
