import { prisma } from '@/lib/prisma'

function toMonthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export async function getConsolidatedStats(year?: number) {
  const yearFilter = year
    ? { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) }
    : undefined

  const [rencontres, centerVisits] = await Promise.all([
    prisma.rencontre.findMany({
      where: yearFilter ? { maraude: { date: yearFilter } } : undefined,
      select: {
        maraude: { select: { date: true } },
        personnes: { select: { person_id: true } },
        prestations: { select: { categorie: { select: { label: true } } } },
      },
    }),
    prisma.centerVisit.findMany({
      where: yearFilter ? { visit_date: yearFilter } : undefined,
      select: {
        visit_date: true,
        prestations: { select: { categorie: { select: { label: true } } } },
      },
    }),
  ])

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
    .map(([month, counts]) => ({
      month,
      maraude: counts.maraude,
      centre: counts.centre,
      total: counts.maraude + counts.centre,
    }))
    .sort((a, b) => a.month.localeCompare(b.month))

  const totalPersonnesMaraude = rencontres.reduce((sum, r) => sum + r.personnes.length, 0)
  const by_type = {
    maraude: totalPersonnesMaraude,
    centre: centerVisits.length,
    total: totalPersonnesMaraude + centerVisits.length,
  }

  const themeMap = new Map<string, number>()
  const countByCategorie = (items: { prestations: { categorie: { label: string } }[] }[]) => {
    for (const it of items) {
      for (const p of it.prestations) {
        themeMap.set(p.categorie.label, (themeMap.get(p.categorie.label) ?? 0) + 1)
      }
    }
  }
  countByCategorie(rencontres)
  countByCategorie(centerVisits)

  const by_theme = Array.from(themeMap.entries())
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count)

  const actions = await getActionStats(year)

  return { by_month, by_type, by_theme, actions }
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
