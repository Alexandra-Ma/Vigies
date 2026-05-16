import { MapPin, Users, Building2, Clock } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { STATS_HEBDO } from '@/lib/data'

const MONTHLY = [
  { mois: 'Jan', rencontres: 68, centre: 112 },
  { mois: 'Fév', rencontres: 74, centre: 98 },
  { mois: 'Mar', rencontres: 82, centre: 134 },
  { mois: 'Avr', rencontres: 91, centre: 141 },
  { mois: 'Mai', rencontres: 31, centre: 47 },
]

const TOP_ZONES = [
  { zone: 'Perpignan Centre', pct: 38 },
  { zone: 'Perpignan Est', pct: 27 },
  { zone: 'Perpignan Nord', pct: 19 },
  { zone: 'Saint-Estève', pct: 10 },
  { zone: 'Autres', pct: 6 },
]

const TOP_PRESTA = [
  { label: 'Café', n: 142 },
  { label: 'Écoute', n: 98 },
  { label: 'Repas chaud', n: 87 },
  { label: 'Kit hygiène', n: 73 },
  { label: 'Aide admin', n: 61 },
]

const maxVal = Math.max(...MONTHLY.map(m => Math.max(m.rencontres, m.centre)))

export default function StatistiquesPage() {
  const stats = STATS_HEBDO

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Statistiques</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Saison en cours · janvier – mai 2025</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Maraudes', value: 24, sub: 'total saison', icon: <MapPin size={14} /> },
          { label: 'Rencontres', value: 346, sub: '+18 % vs saison N-1', icon: <Users size={14} /> },
          { label: 'Personnes uniques', value: 89, sub: '27 nouveaux', icon: <Users size={14} /> },
          { label: 'Venues centre', value: 532, sub: 'passages enregistrés', icon: <Building2 size={14} /> },
        ].map(kpi => (
          <Card key={kpi.label} padding="md">
            <div className="flex items-center gap-1.5 text-(--color-text-muted) text-[11px] font-semibold uppercase tracking-wide mb-1">
              {kpi.icon}{kpi.label}
            </div>
            <p className="text-[30px] font-bold text-(--color-text) tabular-nums tracking-tight">{kpi.value}</p>
            <p className="text-xs text-(--color-text-muted) mt-0.5">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Bar chart — rencontres par mois */}
      <Card padding="md">
        <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Activité mensuelle</h2>
        <div className="flex items-end gap-1.5 sm:gap-3 h-32 sm:h-40">
          {MONTHLY.map(m => (
            <div key={m.mois} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full flex items-end gap-1 flex-1">
                <div
                  className="flex-1 rounded-t-md bg-(--color-primary) opacity-80"
                  style={{ height: `${(m.rencontres / maxVal) * 100}%` }}
                  title={`${m.rencontres} rencontres`}
                />
                <div
                  className="flex-1 rounded-t-md bg-(--color-success) opacity-70"
                  style={{ height: `${(m.centre / maxVal) * 100}%` }}
                  title={`${m.centre} venues centre`}
                />
              </div>
              <span className="text-[11px] font-semibold text-(--color-text-muted)">{m.mois}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-3">
          <div className="flex items-center gap-1.5 text-[12px] text-(--color-text-muted)">
            <div className="w-3 h-3 rounded-sm bg-(--color-primary) opacity-80" />Rencontres maraude
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-(--color-text-muted)">
            <div className="w-3 h-3 rounded-sm bg-(--color-success) opacity-70" />Venues centre
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top zones */}
        <Card padding="md">
          <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Zones les plus fréquentées</h2>
          <div className="space-y-3">
            {TOP_ZONES.map(z => (
              <div key={z.zone}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span className="font-medium text-(--color-text)">{z.zone}</span>
                  <span className="font-semibold text-(--color-text-muted) tabular-nums">{z.pct} %</span>
                </div>
                <div className="h-2 bg-(--color-surface-alt) rounded-full overflow-hidden">
                  <div
                    className="h-full bg-(--color-primary) rounded-full"
                    style={{ width: `${z.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top prestations */}
        <Card padding="md">
          <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Prestations les plus demandées</h2>
          <div className="space-y-3">
            {TOP_PRESTA.map(p => (
              <div key={p.label}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span className="font-medium text-(--color-text)">{p.label}</span>
                  <span className="font-semibold text-(--color-text-muted) tabular-nums">{p.n}</span>
                </div>
                <div className="h-2 bg-(--color-surface-alt) rounded-full overflow-hidden">
                  <div
                    className="h-full bg-(--color-success) rounded-full"
                    style={{ width: `${(p.n / TOP_PRESTA[0].n) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Cette semaine récap */}
      <Card padding="md">
        <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Cette semaine</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Maraudes', value: stats.maraudes, icon: <MapPin size={14} /> },
            { label: 'Rencontres', value: stats.rencontres, icon: <Users size={14} /> },
            { label: 'Venues centre', value: stats.venuesCentre, icon: <Building2 size={14} /> },
            { label: 'Heures terrain', value: stats.heures, icon: <Clock size={14} /> },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="flex items-center justify-center gap-1 text-(--color-text-muted) text-[11px] font-semibold uppercase tracking-wide mb-1">
                {s.icon}{s.label}
              </div>
              <p className="text-[26px] font-bold text-(--color-primary) tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
