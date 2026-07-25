// Helpers de formatage date/heure — source unique (remplace ~15 copies inline).

export type DateInput = string | Date

const toDate = (d: DateInput): Date => (d instanceof Date ? d : new Date(d))

/**
 * 'short'   → « 12 juil. 2026 »
 * 'full'    → « samedi 12 juillet 2026 »
 * 'weekday' → « samedi 12 juillet » (sans année)
 * 'numeric' → « 12/07/2026 »
 */
export function formatDate(
  d: DateInput,
  style: 'short' | 'full' | 'weekday' | 'numeric' = 'short',
): string {
  const date = toDate(d)
  switch (style) {
    case 'full':
      return date.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
    case 'weekday':
      return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    case 'numeric':
      return date.toLocaleDateString('fr-FR')
    case 'short':
    default:
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  }
}

/** « 14:32 » — null/undefined → « – » */
export function formatTime(d: DateInput | null | undefined): string {
  if (d == null) return '–'
  return toDate(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

/** « 2h05 » — null si borne manquante ou durée ≤ 0 */
export function durationLabel(start: DateInput | null, end: DateInput | null): string | null {
  if (!start || !end) return null
  const diffMs = toDate(end).getTime() - toDate(start).getTime()
  if (diffMs <= 0) return null
  const totalMin = Math.round(diffMs / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return `${h}h${String(m).padStart(2, '0')}`
}

/** Lundi 00:00:00 (heure locale) de la semaine de `now` */
export function getWeekStart(now: Date = new Date()): Date {
  const d = new Date(now)
  const day = d.getDay() // 0 = dimanche
  const diff = (day === 0 ? -6 : 1) - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

/** 'YYYY-MM-DD' en heure locale (évite le décalage TZ de toISOString) */
export function toISODate(d: DateInput): string {
  const date = toDate(d)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Jours entiers écoulés entre `from` et `to` (défaut : maintenant) */
export function daysBetween(from: DateInput, to: DateInput | null = null): number {
  const a = toDate(from).getTime()
  const b = to ? toDate(to).getTime() : Date.now()
  return Math.floor((b - a) / 86_400_000)
}
