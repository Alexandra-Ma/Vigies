'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Clock, MapPin, ArrowRight, Users, Plus } from 'lucide-react'
import { Fab } from '@/components/ui/Fab'
import { SaisieRapideForm } from './SaisieRapideForm'
import { VenueRow } from './VenueRow'
import { formatDate } from '@/lib/format'
import type { ObjetAccueil, VenueItem } from './types'

type LastMaraude = {
  id: string
  date: Date | string
  zone: { label: string } | null
  _count: { rencontres: number; suivis: number }
} | null

function computeStats(venues: VenueItem[]) {
  const total = venues.length
  const personnes = new Set(venues.flatMap((v) => v.personnes.map((p) => p.id))).size
  const premiers = venues.filter((v) => v.motif.includes('Premier accueil')).length
  const motifsCount: Record<string, number> = {}
  venues.forEach((v) => v.motif.forEach((m) => { motifsCount[m] = (motifsCount[m] || 0) + 1 }))
  const top = Object.entries(motifsCount).sort((a, b) => b[1] - a[1]).slice(0, 4)
  return { total, personnes, premiers, top }
}

export function AccueilDuJour({ initialVenues, objetsAccueil, lastMaraude }: {
  initialVenues: VenueItem[]
  objetsAccueil: ObjetAccueil[]
  lastMaraude: LastMaraude
}) {
  const [venues, setVenues] = useState<VenueItem[]>(initialVenues)
  const [order, setOrder] = useState<'desc' | 'asc'>('desc')
  const [showMobileForm, setShowMobileForm] = useState(false)

  const stats = useMemo(() => computeStats(venues), [venues])
  const ordered = useMemo(() => (order === 'desc' ? [...venues].reverse() : venues), [venues, order])

  const handleCreated = (v: VenueItem) => {
    setVenues((prev) => [...prev, v])
    setShowMobileForm(false)
    setTimeout(() => setVenues((prev) => prev.map((x) => (x.id === v.id ? { ...x, isFresh: false } : x))), 1800)
  }

  return (
    <>
      <div className="mb-6 bg-(--color-surface) rounded-xl border border-(--color-border) px-5 py-4">
        <div className="md:hidden">
          <div className="grid grid-cols-3 text-center gap-2">
            <div><b className="block text-[22px] font-bold text-(--color-text) tabular-nums">{stats.total}</b><span className="text-[11px] text-(--color-text-muted)">venues</span></div>
            <div><b className="block text-[22px] font-bold text-(--color-text) tabular-nums">{stats.personnes}</b><span className="text-[11px] text-(--color-text-muted)">personnes</span></div>
            <div><b className="block text-[22px] font-bold text-(--color-warning) tabular-nums">{stats.premiers}</b><span className="text-[11px] text-(--color-text-muted)">premier·e</span></div>
          </div>
          {stats.top.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-(--color-border)">
              {stats.top.map(([m, n]) => (
                <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text)">
                  {m} <span className="text-(--color-text-muted) tabular-nums">·{n}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm flex-wrap">
          <div><b className="text-[22px] font-bold text-(--color-text) tabular-nums">{stats.total}</b><span className="text-(--color-text-muted) ml-1.5">venues</span></div>
          <div className="w-px h-5 bg-(--color-border)" />
          <div><b className="text-[22px] font-bold text-(--color-text) tabular-nums">{stats.personnes}</b><span className="text-(--color-text-muted) ml-1.5">personnes uniques</span></div>
          <div className="w-px h-5 bg-(--color-border)" />
          <div><b className="text-[22px] font-bold text-(--color-warning) tabular-nums">{stats.premiers}</b><span className="text-(--color-text-muted) ml-1.5">premier·e accueil</span></div>
          {stats.top.length > 0 && (
            <>
              <div className="w-px h-5 bg-(--color-border)" />
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Motifs</span>
                {stats.top.map(([m, n]) => (
                  <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text)">
                    {m} <span className="text-(--color-text-muted) tabular-nums">·{n}</span>
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="md:flex md:gap-4 md:items-start">
        <div className="md:flex-1 md:min-w-0 bg-(--color-surface) rounded-xl border border-(--color-border) overflow-hidden">
          <div className="h-12 px-4 md:px-5 flex items-center gap-2 md:gap-3 border-b border-(--color-border) overflow-x-auto">
            <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide shrink-0">{venues.length} venues</span>
            <div className="flex-1" />
            <button
              onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
              className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-(--color-border) bg-(--color-surface) text-xs font-semibold text-(--color-text) hover:bg-(--color-surface-alt) transition-colors cursor-pointer"
            >
              <Clock size={12} />
              <span className="hidden md:inline">{order === 'desc' ? 'Récent → ancien' : 'Ancien → récent'}</span>
            </button>
          </div>

          <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-2.5 border-b border-(--color-border) text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
            <div>Heure</div><div>Personne(s)</div><div>Motif &amp; note</div><div>Agent</div><div />
          </div>

          {ordered.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-(--color-text-muted)">Aucune venue aujourd&apos;hui</div>
          ) : (
            ordered.map((v) => <VenueRow key={v.id} venue={v} />)
          )}

          <div className="py-5 text-center text-[12px] text-(--color-text-faint)">↑ Début de journée</div>
        </div>

        <div className="hidden md:flex md:flex-col md:w-90 md:shrink-0 gap-4">
          {lastMaraude && (
            <div className="rounded-xl border border-(--color-border) overflow-hidden bg-(--color-surface)">
              <div className="px-4 py-3 border-b border-(--color-border) flex items-center justify-between">
                <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Dernière maraude</p>
                <Link href={`/maraudes/${lastMaraude.id}`} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-primary) no-underline hover:underline">
                  Voir <ArrowRight size={12} />
                </Link>
              </div>
              <div className="px-4 py-3 space-y-2">
                <p className="text-[15px] font-bold text-(--color-text)">{formatDate(lastMaraude.date, 'weekday')}</p>
                {lastMaraude.zone && (
                  <p className="flex items-center gap-1.5 text-[13px] text-(--color-text-muted)"><MapPin size={13} className="shrink-0" />{lastMaraude.zone.label}</p>
                )}
                <div className="flex items-center gap-4 pt-1">
                  <div>
                    <p className="text-[22px] font-bold text-(--color-primary) tabular-nums leading-none">{lastMaraude._count.rencontres}</p>
                    <p className="text-[11px] text-(--color-text-muted)">rencontre{lastMaraude._count.rencontres !== 1 ? 's' : ''}</p>
                  </div>
                  {lastMaraude._count.suivis > 0 && (
                    <div>
                      <p className="text-[22px] font-bold text-(--color-success) tabular-nums leading-none">{lastMaraude._count.suivis}</p>
                      <p className="text-[11px] text-(--color-text-muted)">suivi{lastMaraude._count.suivis !== 1 ? 's' : ''}</p>
                    </div>
                  )}
                  <div className="ml-auto flex items-center gap-1.5 text-[12px] font-semibold">
                    <Users size={13} className="text-(--color-text-muted)" />
                    <span className="text-(--color-text)">{lastMaraude._count.rencontres} personne{lastMaraude._count.rencontres !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-(--color-border) overflow-hidden">
            <SaisieRapideForm objetsAccueil={objetsAccueil} onCreated={handleCreated} />
          </div>
        </div>
      </div>

      <Fab onClick={() => setShowMobileForm(true)} ariaLabel="Nouvelle venue" icon={<Plus size={24} />} hideAbove="md" className="z-50" />

      {showMobileForm && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileForm(false)} />
          <div className="relative w-full max-h-[92dvh] overflow-y-auto rounded-t-2xl border-t border-(--color-border)">
            <div className="flex justify-center pt-2.5 pb-1"><div className="w-10 h-1 rounded-full bg-(--color-border)" /></div>
            <SaisieRapideForm objetsAccueil={objetsAccueil} onCreated={handleCreated} onClose={() => setShowMobileForm(false)} />
          </div>
        </div>
      )}
    </>
  )
}
