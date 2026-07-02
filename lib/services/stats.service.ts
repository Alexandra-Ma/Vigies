import { prisma } from '@/lib/prisma'

const THEME_PATTERNS: Record<string, RegExp> = {
  Santé: /santé|soin|médic|médecin|hôpital|infirmier|psycho|psychiatrie|dentiste/i,
  Logement: /logement|hébergement|squat|domicile|nuit|dal|expulsion|relogement/i,
  Administratif: /administrat|papier|dossier|caf|préfecture|titre|carte|document|état civil|identité/i,
  'Hygiène & Vestiaire': /douche|hygiène|vestiaire|vêtement|linge|toilette|coiffure/i,
  Alimentaire: /alimentaire|repas|nourriture|colis|alimentation|épicerie/i,
  Social: /social|rsa|aah|aide|allocation|accompagnement|orientation|insertion/i,
}

function classifyTheme(term: string): string {
  for (const [theme, regex] of Object.entries(THEME_PATTERNS)) {
    if (regex.test(term)) return theme
  }
  return 'Autre'
}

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
        needs_identified: true,
        maraude: { select: { date: true } },
        personnes: { select: { person_id: true } },
      },
    }),
    prisma.centerVisit.findMany({
      where: yearFilter ? { visit_date: yearFilter } : undefined,
      select: {
        request_object: true,
        visit_date: true,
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

  for (const r of rencontres) {
    for (const need of r.needs_identified) {
      const theme = classifyTheme(need)
      themeMap.set(theme, (themeMap.get(theme) ?? 0) + 1)
    }
  }

  for (const v of centerVisits) {
    const theme = classifyTheme(v.request_object)
    themeMap.set(theme, (themeMap.get(theme) ?? 0) + 1)
  }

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

  const actions = await prisma.socialAction.findMany({
    where: yearFilter ? { action_date: yearFilter } : undefined,
    select: { action_type: true },
  })

  const byTypeMap = new Map<string, number>()
  for (const a of actions) {
    byTypeMap.set(a.action_type, (byTypeMap.get(a.action_type) ?? 0) + 1)
  }

  return {
    total: actions.length,
    by_type: Array.from(byTypeMap.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count),
  }
}
