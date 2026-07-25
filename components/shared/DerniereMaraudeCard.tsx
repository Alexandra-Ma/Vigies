import Link from 'next/link'
import { Clock, Play } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatTime } from '@/lib/format'

type Maraude = {
  id: string
  date: Date | string
  start_time: Date | string | null
  end_time: Date | string | null
  zone: { label: string } | null
  _count: { rencontres: number; suivis: number }
}

export function DerniereMaraudeCard({ maraude }: { maraude: Maraude | null }) {
  if (!maraude) {
    return (
      <Card padding="md">
        <p className="text-[13px] text-(--color-text-muted)">Aucune maraude enregistrée.</p>
        <Link href="/maraude/nouvelle" className="text-[13px] font-semibold text-(--color-primary) mt-2 flex items-center gap-1 no-underline hover:underline">
          <Play size={13} /> Démarrer une maraude
        </Link>
      </Card>
    )
  }
  return (
    <Card padding="md">
      <div className="flex justify-between items-baseline gap-3">
        <p className="text-[15px] font-semibold text-(--color-text)">
          {formatDate(maraude.date, 'weekday')}{maraude.zone ? ` · ${maraude.zone.label}` : ''}
        </p>
        {maraude.start_time && maraude.end_time && (
          <p className="text-xs text-(--color-text-muted) shrink-0 flex items-center gap-1">
            <Clock size={11} />{formatTime(maraude.start_time)}–{formatTime(maraude.end_time)}
          </p>
        )}
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        <Badge>{maraude._count.rencontres} rencontre{maraude._count.rencontres !== 1 ? 's' : ''}</Badge>
        {maraude._count.suivis > 0 && (
          <Badge>{maraude._count.suivis} suivi{maraude._count.suivis !== 1 ? 's' : ''} créé{maraude._count.suivis !== 1 ? 's' : ''}</Badge>
        )}
      </div>
    </Card>
  )
}
