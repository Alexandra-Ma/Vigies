import { prisma } from '@/lib/prisma'
import { getWeekStart } from '@/lib/format'

function toMonthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function hoursLabel(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return `${h}h${String(m).padStart(2, '0')}`
}

export async function getConsolidatedStats(year?: number) {
  const yearFilter = year
    ? { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) }
    : undefined
  const weekStart = getWeekStart()

  const [rencontres, centerVisits, maraudeCount, weekMaraudes, weekCentre] = await Promise.all([
    prisma.rencontre.findMany({
      where: yearFilter ? { maraude: { date: yearFilter } } : undefined,
      select: {
        maraude: { select: { date: true, zone: { select: { label: true } } } },
        zone: { select: { label: true } },
        personnes: { select: { person_id: true } },
        prestations: { select: { categorie: { select: { label: true } } } },
      },
    }),
    prisma.centerVisit.findMany({
      where: yearFilter ? { visit_date: yearFilter } : undefined,
      select: {
        visit_date: true,
        persons: { select: { person_id: true } },
        prestations: { select: { categorie: { select: { label: true } } } },
      },
    }),
    prisma.maraude.count({ where: yearFilter ? { date: yearFilter } : undefined }),
    prisma.maraude.findMany({
      where: { date: { gte: weekStart } },
      select: { start_time: true, end_time: true, _count: { select: { rencontres: true } } },
    }),
    prisma.centerVisit.count({ where: { visit_date: { gte: weekStart } } }),
  ])

  // ── Répartition mensuelle ──
  const monthMap = new Map<string, { maraude: number; centre: number }>()
  for (const r of rencontres) {
    const key = toMonthKey(r.maraude.date)
    const entry = monthMap.get(key) ?? { maraude: 0, centre: 0 }
    entry.maraude += r.personnes.length
    monthMap.set(key, entry)
  }
  for (const v of centerVisits) {
    const key = toMonthKey(v.visit_date)
    const entry = monthMap.get(key) ?? { maraude: 0, centre: 0 }
    entry.centre += 1
    monthMap.set(key, entry)
  }
  const by_month = Array.from(monthMap.entries())
    .map(([month, counts]) => ({ month, maraude: counts.maraude, centre: counts.centre, total: counts.maraude + counts.centre }))
    .sort((a, b) => a.month.localeCompare(b.month))

  // ── Répartition par type ──
  const totalPersonnesMaraude = rencontres.reduce((sum, r) => sum + r.personnes.length, 0)
  const by_type = {
    maraude: totalPersonnesMaraude,
    centre: centerVisits.length,
    total: totalPersonnesMaraude + centerVisits.length,
  }

  // ── Catégories de prestations les plus demandées ──
  const themeMap = new Map<string, number>()
  const countByCategorie = (items: { prestations: { categorie: { label: string } }[] }[]) => {
    for (const it of items) for (const p of it.prestations) themeMap.set(p.categorie.label, (themeMap.get(p.categorie.label) ?? 0) + 1)
  }
  countByCategorie(rencontres)
  countByCategorie(centerVisits)
  const by_theme = Array.from(themeMap.entries())
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count)

  // ── KPIs ──
  const uniquePersons = new Set<string>()
  for (const r of rencontres) for (const p of r.personnes) uniquePersons.add(p.person_id)
  for (const v of centerVisits) for (const p of v.persons) uniquePersons.add(p.person_id)
  const kpis = {
    maraudes: maraudeCount,
    rencontres: totalPersonnesMaraude,
    personnes_uniques: uniquePersons.size,
    venues_centre: centerVisits.length,
  }

  // ── Top zones (rencontre.zone sinon maraude.zone) ──
  const zoneMap = new Map<string, number>()
  for (const r of rencontres) {
    const label = r.zone?.label ?? r.maraude.zone?.label ?? 'Non renseignée'
    zoneMap.set(label, (zoneMap.get(label) ?? 0) + r.personnes.length)
  }
  const zoneTotal = Array.from(zoneMap.values()).reduce((a, b) => a + b, 0)
  const sortedZones = Array.from(zoneMap.entries())
    .map(([zone, count]) => ({ zone, count }))
    .sort((a, b) => b.count - a.count)
  const pct = (n: number) => (zoneTotal ? Math.round((n / zoneTotal) * 100) : 0)
  const rest = sortedZones.slice(5).reduce((s, z) => s + z.count, 0)
  const top_zones = [
    ...sortedZones.slice(0, 5).map((z) => ({ zone: z.zone, count: z.count, pct: pct(z.count) })),
    ...(rest > 0 ? [{ zone: 'Autres', count: rest, pct: pct(rest) }] : []),
  ]

  // ── Cette semaine ──
  let heuresMin = 0
  let weekRencontres = 0
  for (const m of weekMaraudes) {
    if (m.start_time && m.end_time) heuresMin += Math.max(0, (m.end_time.getTime() - m.start_time.getTime()) / 60000)
    weekRencontres += m._count.rencontres
  }
  const semaine = {
    maraudes: weekMaraudes.length,
    rencontres: weekRencontres,
    venues_centre: weekCentre,
    heures_terrain: hoursLabel(heuresMin),
  }

  const actions = await getActionStats(year)

  return { by_month, by_type, by_theme, kpis, top_zones, semaine, actions }
}

export async function getActionStats(year?: number) {
  const yearFilter = year
    ? { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) }
    : undefined

  const total = await prisma.socialAction.count({
    where: yearFilter ? { action_date: yearFilter } : undefined,
  })

  return { total }
}
