import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, MapPin, Building2, FileText } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { PersonProfile } from './PersonProfile'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'

function formatDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default async function PersonneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      rencontres: {
        include: { rencontre: { include: { maraude: true } } },
        take: 50,
      },
      center_visits: {
        orderBy: { visit_date: 'desc' },
        take: 50,
      },
      suivis_maraude: {
        select: { suivi_id: true, suivi: { select: { id: true, rencontre_id: true } } },
      },
    },
  })

  if (!person) notFound()

  const rencontreToSuivi = new Map(
    person.suivis_maraude
      .filter(sm => sm.suivi.rencontre_id)
      .map(sm => [sm.suivi.rencontre_id!, sm.suivi.id]),
  )

  type HistoEntry = {
    key: string
    type: 'maraude' | 'centre'
    date: Date
    zone: string | null
    presta: string[]
    notes: string | null
    suivi_id: string | null
  }

  const history: HistoEntry[] = [
    ...person.rencontres.map((rp, i) => ({
      key: `r-${i}`,
      type: 'maraude' as const,
      date: rp.rencontre.maraude?.date ?? rp.rencontre.created_at,
      zone: rp.rencontre.location_specific ?? rp.rencontre.maraude?.zone ?? null,
      presta: rp.rencontre.services_provided,
      notes: rp.rencontre.observations ?? null,
      suivi_id: rencontreToSuivi.get(rp.rencontre.id) ?? null,
    })),
    ...person.center_visits.map((v, i) => ({
      key: `c-${i}`,
      type: 'centre' as const,
      date: v.visit_date,
      zone: null,
      presta: v.items_delivered,
      notes: v.notes ?? null,
      suivi_id: null,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  return (
    <>
      <Link href="/personnes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Retour aux personnes
      </Link>

      <PersonProfile person={{
        id: person.id,
        alias: person.alias,
        first_name: person.first_name,
        last_name: person.last_name,
        description: person.description,
        phone: person.phone,
        email: person.email,
        sexe: person.sexe as 'H' | 'F' | null,
        tranche_age: person.tranche_age ?? null,
        origine: person.origine ?? null,
      }} />

      {/* Historique */}
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
        Historique · {history.length} entrée{history.length !== 1 ? 's' : ''}
      </p>

      {history.length === 0 ? (
        <p className="text-sm text-(--color-text-muted) text-center py-10">Pas encore d&apos;historique.</p>
      ) : (
        <div className="space-y-3">
          {history.map(h => (
            <Card key={h.key} padding="none">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: h.type === 'maraude' ? 'var(--color-primary-soft)' : 'var(--color-success-soft)',
                      color: h.type === 'maraude' ? 'var(--color-primary)' : 'var(--color-success)',
                    }}
                  >
                    {h.type === 'maraude' ? <MapPin size={16} /> : <Building2 size={16} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-(--color-text)">
                      {h.type === 'maraude'
                        ? h.zone ? `Maraude · ${h.zone}` : 'Maraude'
                        : 'Venue au centre'}
                    </p>
                    <p className="text-[12px] text-(--color-text-muted) mt-0.5">{formatDate(h.date)}</p>
                  </div>
                  {h.suivi_id && (
                    <Link
                      href={`/suivis/${h.suivi_id}?person_id=${person.id}`}
                      className="flex items-center gap-1 text-[12px] font-semibold no-underline shrink-0"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      <FileText size={13} />
                      Suivi
                    </Link>
                  )}
                </div>
              </CardHeader>
              {(h.presta.length > 0 || h.notes) && (
                <CardContent>
                  {h.presta.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {h.presta.map(p => <Badge key={p}>{p}</Badge>)}
                    </div>
                  )}
                  {h.notes && (
                    <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">
                      « {h.notes} »
                    </p>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
