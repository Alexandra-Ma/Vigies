// Persistance de la maraude en cours (sessionStorage), typée et centralisée.

const KEY = 'maraude_en_cours'

export type MaraudeEnCours = {
  id: string
  zone: string
  agents: string[]
}

export function getMaraudeEnCours(): MaraudeEnCours | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as MaraudeEnCours) : null
  } catch {
    return null
  }
}

export function setMaraudeEnCours(value: MaraudeEnCours): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* quota / mode privé — non bloquant */
  }
}

export function clearMaraudeEnCours(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* non bloquant */
  }
}
