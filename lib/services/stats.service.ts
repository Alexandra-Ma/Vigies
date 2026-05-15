import { prisma } from '@/lib/prisma'
import type { HabitatType, HousingResult } from '@prisma/client'

const STABLE_OUTCOMES: HousingResult[] = [
  'HEBERGEMENT_STABLE', 'LOGEMENT_ADAPTE', 'LOGEMENT_AUTONOME', 'RETOUR_FAMILLE',
]
const PRECARIOUS_HABITATS: HabitatType[] = [
  'RUE', 'SQUAT', 'HEBERGEMENT_URGENCE', 'HEBERGEMENT_ASSOCIATION',
  'HEBERGEMENT_TIERS', 'HOTEL_SOCIAL', 'LOGEMENT_INSALUBRE',
]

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

  const [presences, centerVisits] = await Promise.all([
    prisma.maraudePresence.findMany({
      where: yearFilter ? { maraude: { date: yearFilter } } : undefined,
      select: {
        needs_identified: true,
        maraude: { select: { date: true } },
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

  for (const p of presences) {
    const key = toMonthKey(p.maraude.date)
    const entry = monthMap.get(key) ?? { maraude: 0, centre: 0 }
    entry.maraude += 1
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

  const by_type = {
    maraude: presences.length,
    centre: centerVisits.length,
    total: presences.length + centerVisits.length,
  }

  const themeMap = new Map<string, number>()

  for (const p of presences) {
    for (const need of p.needs_identified) {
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

  const [progression, actions] = await Promise.all([
    getProgressionStats(year),
    getActionStats(year),
  ])

  return { by_month, by_type, by_theme, progression, actions }
}

export async function getProgressionStats(year?: number) {
  const yearFilter = year
    ? { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) }
    : undefined

  const followUps = await prisma.socialFollowUp.findMany({
    where: yearFilter ? { opened_at: yearFilter } : undefined,
    select: { initial_habitat_type: true, final_housing_situation: true },
  })

  const total = followUps.length
  const fromPrecarious = followUps.filter((f) =>
    PRECARIOUS_HABITATS.includes(f.initial_habitat_type as HabitatType),
  )
  const reachedStable = fromPrecarious.filter((f) =>
    STABLE_OUTCOMES.includes(f.final_housing_situation as HousingResult),
  )
  const rate =
    fromPrecarious.length > 0
      ? Math.round((reachedStable.length / fromPrecarious.length) * 1000) / 10
      : 0

  const byOutcomeMap = new Map<string, number>()
  for (const f of followUps) {
    byOutcomeMap.set(f.final_housing_situation, (byOutcomeMap.get(f.final_housing_situation) ?? 0) + 1)
  }

  const journeyMap = new Map<string, number>()
  for (const f of followUps) {
    const key = `${f.initial_habitat_type}→${f.final_housing_situation}`
    journeyMap.set(key, (journeyMap.get(key) ?? 0) + 1)
  }

  return {
    total_followed: total,
    from_precarious: fromPrecarious.length,
    reached_stable_housing: reachedStable.length,
    progression_rate_pct: rate,
    by_outcome: Array.from(byOutcomeMap.entries())
      .map(([outcome, count]) => ({ outcome, count }))
      .sort((a, b) => b.count - a.count),
    journey_map: Array.from(journeyMap.entries())
      .map((entry) => {
        const [from, to] = entry[0].split('→')
        return { from, to, count: entry[1] }
      })
      .sort((a, b) => b.count - a.count),
  }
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
