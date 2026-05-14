export type Sexe = 'H' | 'F' | 'Autre' | '?'
export type TrancheAge = '0-6' | '7-15' | '16-24' | '25-39' | '40-59' | '60+'
export type TypeInteraction = 'maraude' | 'centre'

export interface Personne {
  id: string
  alias: string
  age: TrancheAge
  sexe: Sexe
  desc: string
  logement: string
  situation: string
  ressources: string
  langue: string
  tags: string[]
  lastSeen: string
}

export interface Prestation {
  id: string
  label: string
  icon: string
}

export interface Encounter {
  id: string
  alias: string
  age?: string
  sexe?: string
  isNew: boolean
  presta: string[]
  notes?: string
  time: string
  zone?: string
}

export interface HistoriqueEntry {
  date: string
  type: TypeInteraction
  zone?: string
  presta: string[]
  notes?: string
}

export interface Venue {
  id: string
  heure: string
  alias: string
  personId: string | null
  motif: string[]
  notes: string
  agent: string
  isFresh?: boolean
}

export interface Maraude {
  id: string
  date: string
  zone: string
  debut: string
  fin?: string
  encounters: Encounter[]
  agents: string[]
}

export interface StatsHebdo {
  maraudes: number
  rencontres: number
  heures: string
  venuesCentre: number
  delta: number
}

export interface StatsJour {
  total: number
  personnes: number
  premiers: number
  top: [string, number][]
}
