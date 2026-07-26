import Link from 'next/link'
import { Play, MapPin, Clock, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { KpiStat } from '@/components/ui/KpiStat'
import { formatDate, formatTime, durationLabel } from '@/lib/format'
import { listMaraudes } from '@/lib/services/maraude.service'

export default async function MaraudesPage() {
  const maraudes = await listMaraudes()
  const totalRencontres = maraudes.reduce((sum, m) => sum + m._count.rencontres, 0)

  return (
    <>
      <PageHeader
        title="Maraudes"
        subtitle={`${maraudes.length} sortie${maraudes.length !== 1 ? 's' : ''} · ${totalRencontres} rencontre${totalRencontres !== 1 ? 's' : ''}`}
        action={
          <Link href="/maraude/nouvelle" className="no-underline">
            <Button size="sm" icon={<Play size={14} fill="currentColor" />}>Nouvelle maraude</Button>
          </Link>
        }
      />

      {maraudes.length === 0 ? (
        <EmptyState title="Aucune maraude enregistrée" />
      ) : (
        <div className="space-y-3">
          {maraudes.map((m) => {
            const duree = durationLabel(m.start_time, m.end_time)
            return (
              <Link key={m.id} href={`/maraudes/${m.id}`} className="no-underline block">
                <Card padding="md" className="hover:border-(--color-primary) transition-colors cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[15px] font-semibold text-(--color-text)">
                        {formatDate(m.date)}{m.zone ? ` · ${m.zone.label}` : ''}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[13px] text-(--color-text-muted)">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {formatTime(m.start_time)}
                          {m.end_time ? `–${formatTime(m.end_time)}` : ' · en cours'}
                          {duree ? ` · ${duree}` : ''}
                        </span>
                        {m.team_members.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users size={12} />{m.team_members.join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <KpiStat value={m._count.rencontres} label="rencontres" color="primary" size="md" align="center" />
                      {m._count.suivis > 0 && (
                        <KpiStat value={m._count.suivis} label="suivis" color="success" size="sm" align="center" />
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {m.zone && <Badge><MapPin size={10} className="inline" /> {m.zone.label}</Badge>}
                    {m.general_notes && <Badge>{m.general_notes}</Badge>}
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
