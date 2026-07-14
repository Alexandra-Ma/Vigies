import Link from 'next/link'
import { Play, Building2, Users, MapPin, ArrowRight, Plus, Clock } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/badge'
import { prisma } from '@/lib/prisma'

function getWeekStart(): Date {
  const d = new Date()
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function personLabel(p: { alias: string | null; first_name: string | null; last_name: string | null }): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default async function HomePage() {
  const weekStart = getWeekStart()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [centerVisits, maraudes] = await Promise.all([
    prisma.centerVisit.findMany({
      include: { persons: { include: { person: true } }, prestations: { select: { label: true } }, utilisateur: { select: { prenom: true, nom: true } } },
      orderBy: { visit_date: 'desc' },
      where: { visit_date: { gte: weekStart } },
    }),
    prisma.maraude.findMany({
      include: { zone: true, _count: { select: { rencontres: true, suivis: true } } },
      orderBy: { date: 'desc' },
      take: 20,
    }),
  ])

  const todayVisits = centerVisits.filter(v => v.visit_date >= today && v.visit_date < tomorrow)
  const weekMaraudes = maraudes.filter(m => new Date(m.date) >= weekStart)
  const weekRencontres = weekMaraudes.reduce((sum, m) => sum + m._count.rencontres, 0)
  const lastMaraude = maraudes[0] ?? null

  const venuesAujourdhui = todayVisits.length
  const personnesUniques = new Set(todayVisits.flatMap(v => v.persons.map(p => p.person_id))).size
  const premiersAccueils = todayVisits.filter(v => v.prestations.some(p => p.label === 'Premier accueil')).length

  const recentVisits = todayVisits.slice(0, 5)

  return (
    <div className="space-y-8">

      {/* Greeting */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Tableau de bord</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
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

      {/* Stats hebdo */}
      <section>
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-[0.8px] mb-3 px-1">
          Cette semaine
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <StatCard
            label="Maraudes"
            value={weekMaraudes.length}
            sub="sorties terrain"
            icon={<MapPin size={12} />}
          />
          <StatCard
            label="Rencontres"
            value={weekRencontres}
            sub="personnes rencontrées"
            icon={<Users size={12} />}
          />
          <StatCard
            label="Venues centre"
            value={centerVisits.length}
            sub="passages enregistrés"
            icon={<Building2 size={12} />}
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

        <Card padding="none">
          {recentVisits.length === 0 ? (
            <p className="text-center text-[13px] text-(--color-text-muted) py-8">Aucune venue enregistrée aujourd&apos;hui</p>
          ) : (
            recentVisits.map((v, i) => (
              <div
                key={v.id}
                className={`flex items-start gap-4 px-4 py-3.5 ${i < recentVisits.length - 1 ? 'border-b border-(--color-border)' : ''}`}
              >
                <span className="text-[13px] font-mono font-semibold text-(--color-text) tabular-nums w-12 shrink-0 mt-0.5">
                  {formatTime(v.visit_date)}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {v.persons.length === 1 ? (
                      <Link href={`/personnes/${v.persons[0].person_id}`} className="text-[14px] font-semibold text-(--color-text) hover:text-(--color-primary) no-underline transition-colors">
                        {personLabel(v.persons[0].person)}
                      </Link>
                    ) : (
                      <span className="text-[14px] font-semibold text-(--color-text)">
                        {v.persons.map(p => personLabel(p.person)).join(' + ')}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1.5 flex-wrap mt-1">
                    {v.prestations.map(p => <Badge key={p.label}>{p.label}</Badge>)}
                  </div>
                </div>
                <span
                  className="text-[11px] w-6 h-6 rounded-full flex items-center justify-center font-bold shrink-0"
                  style={{
                    background: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                  }}
                >
                  {v.utilisateur ? `${v.utilisateur.prenom[0] ?? ''}${v.utilisateur.nom[0] ?? ''}`.toUpperCase() : '—'}
                </span>
              </div>
            ))
          )}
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
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-[0.8px]">
            Dernière maraude
          </h2>
          {lastMaraude && (
            <Link href={`/maraudes/${lastMaraude.id}`} className="text-[13px] font-semibold text-(--color-primary) flex items-center gap-1 no-underline hover:underline">
              Voir <ArrowRight size={14} />
            </Link>
          )}
        </div>
        {lastMaraude ? (
          <Card padding="md">
            <div className="flex justify-between items-baseline gap-3">
              <p className="text-[15px] font-semibold text-(--color-text)">
                {new Date(lastMaraude.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                {lastMaraude.zone ? ` · ${lastMaraude.zone.label}` : ''}
              </p>
              {lastMaraude.start_time && lastMaraude.end_time && (
                <p className="text-xs text-(--color-text-muted) shrink-0 flex items-center gap-1">
                  <Clock size={11} />
                  {formatTime(lastMaraude.start_time)}–{formatTime(lastMaraude.end_time)}
                </p>
              )}
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              <Badge>{lastMaraude._count.rencontres} rencontre{lastMaraude._count.rencontres !== 1 ? 's' : ''}</Badge>
              {lastMaraude._count.suivis > 0 && (
                <Badge>{lastMaraude._count.suivis} suivi{lastMaraude._count.suivis !== 1 ? 's' : ''} créé{lastMaraude._count.suivis !== 1 ? 's' : ''}</Badge>
              )}
            </div>
          </Card>
        ) : (
          <Card padding="md">
            <p className="text-[13px] text-(--color-text-muted)">Aucune maraude enregistrée.</p>
            <Link href="/maraude/nouvelle" className="text-[13px] font-semibold text-(--color-primary) mt-2 flex items-center gap-1 no-underline hover:underline">
              <Play size={13} /> Démarrer une maraude
            </Link>
          </Card>
        )}
      </section>

    </div>
  )
}
