export type VenuePersonne = { id: string; label: string }

export type VenueItem = {
  id: number
  heure: string
  personnes: VenuePersonne[]
  motif: string[]
  notes: string | null
  agent: string
  isFresh?: boolean
}

export type ObjetAccueil = { id: string; label: string; icon: string }
