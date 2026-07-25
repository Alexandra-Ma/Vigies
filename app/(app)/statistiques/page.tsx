import Link from 'next/link'
import { MapPin, Users, Building2, Clock } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { MonthlyBarChart } from '@/components/stats/MonthlyBarChart'
import { RankedBars } from '@/components/stats/RankedBars'
import { getConsolidatedStats } from '@/lib/services/stats.service'

export default async function StatistiquesPage({ searchParams }: { searchParams: Promise<{ annee?: string }> }) {
  const { annee } = await searchParams
  const currentYear = new Date().getFullYear()
  const year = annee && /^\d{4}$/.test(annee) ? Number(annee) : currentYear

  const stats = await getConsolidatedStats(year)
  const yearOptions = [currentYear, currentYear - 1, currentYear - 2]
  const hasData = stats.by_month.length > 0 || stats.by_type.total > 0

  const kpis = [
    { label: 'Maraudes', value: stats.kpis.maraudes, icon: <MapPin size={14} /> },
    { label: 'Rencontres', value: stats.kpis.rencontres, icon: <Users size={14} /> },
    { label: 'Personnes uniques', value: stats.kpis.personnes_uniques, icon: <Users size={14} /> },
    { label: 'Venues centre', value: stats.kpis.venues_centre, icon: <Building2 size={14} /> },
  ]

  const maxTheme = Math.max(1, ...stats.by_theme.map((t) => t.count))
  const themeItems = stats.by_theme.slice(0, 5).map((t) => ({ label: t.theme, value: t.count, width: (t.count / maxTheme) * 100 }))
  const zoneItems = stats.top_zones.map((z) => ({ label: z.zone, value: `${z.pct} %`, width: z.pct }))

  const semaine = [
    { label: 'Maraudes', value: stats.semaine.maraudes, icon: <MapPin size={14} /> },
    { label: 'Rencontres', value: stats.semaine.rencontres, icon: <Users size={14} /> },
    { label: 'Venues centre', value: stats.semaine.venues_centre, icon: <Building2 size={14} /> },
    { label: 'Heures terrain', value: stats.semaine.heures_terrain, icon: <Clock size={14} /> },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Statistiques</h1>
          <p className="text-sm text-(--color-text-muted) mt-1">Année {year}</p>
        </div>
        <div className="flex gap-1 p-1 bg-(--color-surface-alt) rounded-xl shrink-0">
          {yearOptions.map((y) => (
            <Link
              key={y}
              href={`/statistiques?annee=${y}`}
              className="px-3 h-9 rounded-lg text-[13px] font-semibold flex items-center no-underline transition-colors"
              style={{
                background: y === year ? 'var(--color-surface)' : 'transparent',
                color: y === year ? 'var(--color-text)' : 'var(--color-text-muted)',
              }}
            >
              {y}
            </Link>
          ))}
        </div>
      </div>

      {!hasData ? (
        <EmptyState title={`Aucune donnée pour ${year}`} description="Les statistiques apparaîtront dès les premières saisies." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {kpis.map((kpi) => (
              <Card key={kpi.label} padding="md">
                <div className="flex items-center gap-1.5 text-(--color-text-muted) text-[11px] font-semibold uppercase tracking-wide mb-1">
                  {kpi.icon}{kpi.label}
                </div>
                <p className="text-[30px] font-bold text-(--color-text) tabular-nums tracking-tight">{kpi.value}</p>
              </Card>
            ))}
          </div>

          <Card padding="md">
            <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Activité mensuelle</h2>
            <MonthlyBarChart data={stats.by_month} />
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card padding="md">
              <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Zones les plus fréquentées</h2>
              {zoneItems.length > 0 ? <RankedBars items={zoneItems} color="primary" /> : <p className="text-[13px] text-(--color-text-muted)">Aucune zone renseignée.</p>}
            </Card>
            <Card padding="md">
              <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Catégories les plus demandées</h2>
              {themeItems.length > 0 ? <RankedBars items={themeItems} color="success" /> : <p className="text-[13px] text-(--color-text-muted)">Aucune prestation enregistrée.</p>}
            </Card>
          </div>
        </>
      )}

      <Card padding="md">
        <h2 className="text-[13px] font-bold text-(--color-text) mb-4">Cette semaine</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {semaine.map((s) => (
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
