import Link from 'next/link'
import { Play, Building2, Users, Clock, MapPin, ChevronRight, Plus, ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/badge'
import { STATS_HEBDO, VENUES_JOUR } from '@/lib/data'

export default function HomePage() {
  const stats = STATS_HEBDO
  const venuesAujourdhui = VENUES_JOUR.length
  const personnesUniques = new Set(VENUES_JOUR.map(v => v.alias)).size
  const premiersAccueils = VENUES_JOUR.filter(v => v.motif.includes('Premier accueil')).length

  return (
    <div className="space-y-8">

      {/* Greeting */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Prête à sortir ?</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Bonsoir, Léna</p>
      </div>

      {/* Primary CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/maraude/nouvelle" className="no-underline">
          <button className="w-full h-16 bg-(--color-primary) text-(--color-on-primary) rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-[0_6px_20px_color-mix(in_srgb,var(--color-primary)_40%,transparent)] hover:bg-(--color-primary-hover) transition-colors active:scale-[.98] cursor-pointer">
            <Play size={22} fill="currentColor" />
            DÉMARRER MARAUDE
          </button>
        </Link>
        <Link href="/accueil/ajout" className="no-underline">
          <button className="w-full h-16 bg-(--color-surface) border border-(--color-border) text-(--color-text) rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-(--color-surface-alt) transition-colors active:scale-[.98] cursor-pointer">
            <Building2 size={22} className="text-(--color-primary)" />
            ENREGISTRER UNE VENUE
          </button>
        </Link>
      </div>

      {/* Zone selector */}
      <Card padding="sm">
        <div className="flex items-center gap-3 px-1">
          <MapPin size={18} className="text-(--color-primary) shrink-0" />
          <div className="flex-1">
            <p className="text-[11px] text-(--color-text-faint) font-medium">Zone proposée</p>
            <p className="text-[15px] text-(--color-text) font-semibold">Perpignan Est</p>
          </div>
          <ChevronRight size={18} className="text-(--color-text-faint)" />
        </div>
      </Card>

      {/* Stats hebdo */}
      <section>
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-[0.8px] mb-3 px-1">
          Cette semaine
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            label="Maraudes"
            value={stats.maraudes}
            sub={`${stats.heures} sur le terrain`}
            icon={<MapPin size={12} />}
          />
          <StatCard
            label="Rencontres"
            value={stats.rencontres}
            sub={`+${stats.delta} vs semaine −1`}
            subColor="var(--color-success)"
            icon={<Users size={12} />}
          />
          <StatCard
            label="Venues centre"
            value={stats.venuesCentre}
            sub="passages enregistrés"
            icon={<Building2 size={12} />}
          />
          <StatCard
            label="Heures terrain"
            value={stats.heures}
            sub={`${stats.maraudes} sorties`}
            icon={<Clock size={12} />}
          />
        </div>
      </section>

      {/* Accueil du jour — résumé */}
      <section>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-[0.8px]">
            Accueil au centre — aujourd&apos;hui
          </h2>
          <Link href="/accueil" className="text-[13px] font-semibold text-(--color-primary) flex items-center gap-1 no-underline hover:underline">
            Voir tout <ArrowRight size={14} />
          </Link>
        </div>

        {/* Stats du jour */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
          <Card padding="md">
            <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">Venues</p>
            <p className="text-[26px] font-bold text-(--color-text) tabular-nums tracking-tight">{venuesAujourdhui}</p>
          </Card>
          <Card padding="md">
            <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">Personnes</p>
            <p className="text-[26px] font-bold text-(--color-text) tabular-nums tracking-tight">{personnesUniques}</p>
          </Card>
          <Card padding="md">
            <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">1ers accueils</p>
            <p className="text-[26px] font-bold text-(--color-warning) tabular-nums tracking-tight">{premiersAccueils}</p>
          </Card>
        </div>

        {/* Dernières venues */}
        <Card padding="none">
          {[...VENUES_JOUR].reverse().slice(0, 5).map((v, i, arr) => (
            <div
              key={v.id}
              className={`flex items-start gap-4 px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-(--color-border)' : ''}`}
            >
              <span className="text-[13px] font-mono font-semibold text-(--color-text) tabular-nums w-12 shrink-0 mt-0.5">
                {v.heure}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] font-semibold text-(--color-text)">{v.alias}</span>
                  {!v.personId && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-(--color-warning-soft) text-(--color-warning) font-bold tracking-wide">
                      NOUV.
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5 flex-wrap mt-1">
                  {v.motif.map(m => <Badge key={m}>{m}</Badge>)}
                </div>
              </div>
              <span
                className="text-[11px] w-6 h-6 rounded-full flex items-center justify-center font-bold shrink-0"
                style={{
                  background: v.agent === 'LM' ? 'var(--color-primary-soft)' : 'var(--color-success-soft)',
                  color: v.agent === 'LM' ? 'var(--color-primary)' : 'var(--color-success)',
                }}
              >
                {v.agent}
              </span>
            </div>
          ))}
          <Link
            href="/accueil/ajout"
            className="flex items-center justify-center gap-2 py-3 text-(--color-primary) text-[13px] font-semibold no-underline hover:bg-(--color-primary-soft) rounded-b-2xl transition-colors border-t border-(--color-border)"
          >
            <Plus size={15} />
            Ajouter une venue
          </Link>
        </Card>
      </section>

      {/* Dernière maraude */}
      <section>
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-[0.8px] mb-3 px-1">
          Dernière maraude
        </h2>
        <Card padding="md">
          <div className="flex justify-between items-baseline">
            <p className="text-[15px] font-semibold text-(--color-text)">Hier soir · Perpignan Est</p>
            <p className="text-xs text-(--color-text-muted)">2h14</p>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <Badge>9 rencontres</Badge>
            <Badge>3 nouveaux</Badge>
            <Badge>1 orient. 115</Badge>
          </div>
        </Card>
      </section>

    </div>
  )
}
