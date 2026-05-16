import Link from 'next/link'
import { Play, MapPin, Clock, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'

const MARAUDES = [
  {
    id: 'm1', date: 'Hier · 5 mai', heure: '20:15', fin: '22:29', zone: 'Perpignan Est',
    agents: ['LM', 'YB'], rencontres: 9, nouveaux: 3, notes: '1 orient. 115',
  },
  {
    id: 'm2', date: '4 mai', heure: '19:45', fin: '22:00', zone: 'Perpignan Centre',
    agents: ['LM'], rencontres: 7, nouveaux: 1, notes: '',
  },
  {
    id: 'm3', date: '3 mai', heure: '20:00', fin: '21:55', zone: 'Saint-Estève',
    agents: ['YB', 'MR'], rencontres: 5, nouveaux: 2, notes: '2 couvertures distribuées',
  },
  {
    id: 'm4', date: '1er mai', heure: '19:30', fin: '22:10', zone: 'Perpignan Nord',
    agents: ['LM', 'YB', 'MR'], rencontres: 10, nouveaux: 0, notes: '',
  },
]

export default function MaraudesPage() {
  return (
    <>
      <div className="flex items-start justify-between gap-3 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Maraudes</h1>
          <p className="text-sm text-(--color-text-muted) mt-1">4 sorties cette semaine · 31 rencontres</p>
        </div>
        <Link href="/maraude/nouvelle" className="no-underline shrink-0">
          <Button size="sm" icon={<Play size={14} fill="currentColor" />}>
            Nouvelle maraude
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        {MARAUDES.map(m => {
          const [h1, mn1] = m.heure.split(':').map(Number)
          const [h2, mn2] = m.fin.split(':').map(Number)
          const dureeMin = (h2 * 60 + mn2) - (h1 * 60 + mn1)
          const duree = `${Math.floor(dureeMin / 60)}h${String(dureeMin % 60).padStart(2, '0')}`

          return (
            <Card key={m.id} padding="md">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[15px] font-semibold text-(--color-text)">{m.date} · {m.zone}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[13px] text-(--color-text-muted)">
                    <span className="flex items-center gap-1"><Clock size={12} />{m.heure}–{m.fin} · {duree}</span>
                    <span className="flex items-center gap-1"><Users size={12} />{m.agents.join(', ')}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[22px] font-bold text-(--color-primary) tabular-nums">{m.rencontres}</p>
                  <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">rencontres</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                {m.nouveaux > 0 && <Badge variant="warning">{m.nouveaux} nouveau{m.nouveaux > 1 ? 'x' : ''}</Badge>}
                <Badge><MapPin size={10} className="inline" /> {m.zone}</Badge>
                {m.notes && <Badge>{m.notes}</Badge>}
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}
