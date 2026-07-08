'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Play, MapPin, Clock, Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'

type MaraudeItem = {
  id: string
  date: string
  start_time: string | null
  end_time: string | null
  zone: { id: string; label: string } | null
  team_members: string[]
  general_notes: string | null
  _count: { rencontres: number; suivis: number }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatTime(iso: string | null): string {
  if (!iso) return '–'
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

function durationLabel(start: string | null, end: string | null): string | null {
  if (!start || !end) return null
  const diffMin = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (diffMin <= 0) return null
  return `${Math.floor(diffMin / 60)}h${String(diffMin % 60).padStart(2, '0')}`
}

export default function MaraudesPage() {
  const [maraudes, setMaraudes] = useState<MaraudeItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/maraudes')
      .then(r => r.json())
      .then(data => setMaraudes(Array.isArray(data) ? data : []))
      .catch(() => setMaraudes([]))
      .finally(() => setLoading(false))
  }, [])

  const totalRencontres = maraudes.reduce((sum, m) => sum + m._count.rencontres, 0)

  return (
    <>
      <div className="flex items-start justify-between gap-3 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Maraudes</h1>
          <p className="text-sm text-(--color-text-muted) mt-1">
            {loading ? '…' : `${maraudes.length} sortie${maraudes.length !== 1 ? 's' : ''} · ${totalRencontres} rencontre${totalRencontres !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link href="/maraude/nouvelle" className="no-underline shrink-0">
          <Button size="sm" icon={<Play size={14} fill="currentColor" />}>
            Nouvelle maraude
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 rounded-2xl bg-(--color-surface-alt) animate-pulse" />
          ))}
        </div>
      ) : maraudes.length === 0 ? (
        <div className="text-center py-16 text-(--color-text-muted) text-sm">
          Aucune maraude enregistrée
        </div>
      ) : (
        <div className="space-y-3">
          {maraudes.map(m => {
            const duree = durationLabel(m.start_time, m.end_time)
            return (
              <Link key={m.id} href={`/maraudes/${m.id}`} className="no-underline block">
                <Card padding="md" className="hover:border-(--color-primary) transition-colors cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-(--color-text)">
                          {formatDate(m.date)}{m.zone ? ` · ${m.zone.label}` : ''}
                        </p>
                      </div>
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
                      <div>
                        <p className="text-[22px] font-bold text-(--color-primary) tabular-nums leading-none">{m._count.rencontres}</p>
                        <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">rencontres</p>
                      </div>
                      {m._count.suivis > 0 && (
                        <div>
                          <p className="text-[16px] font-bold text-(--color-success) tabular-nums leading-none">{m._count.suivis}</p>
                          <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">suivis</p>
                        </div>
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
