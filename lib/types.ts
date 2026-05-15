// ─── Types UI (présentation, données mock) ─────────────────────────────────

export type TypeInteraction = 'maraude' | 'centre'

export interface Personne {
  id: string
  alias: string
  age: string
  sexe: string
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

export interface PersonneRencontree {
  tempId: string
  alias: string
  sexe: string
  age: string
  origine: string
  isNew: boolean
  existingId?: string
}

export interface Encounter {
  id: string
  personnes: PersonneRencontree[]
  hasSuivi: boolean
  mesureType?: string
  situationFamiliale?: string
  noteSuivi?: string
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

export interface MaraudeUI {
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

// ─── Types DB (dérivés de Prisma) ──────────────────────────────────────────

export type {
  Person,
  Maraude,
  CenterVisit,
  MaraudePresence,
  SocialAction,
  SuiviMaraude,
  SuiviMaraudePersonne,
  SuiviMaraudeSituationInitiale,
  SuiviMaraudeSituationFinale,
  ActionType,
  Sexe,
  TrancheAge,
  Origine,
  MesureType,
  SituationFamiliale,
  MesureEnfant,
  HabitatInitial,
  ZoneStationnement,
  RessourceType,
  AccesDroits,
  AccesSoins,
  PreventionSante,
  AsllProjet,
  AsllAcces,
  AsllMaintien,
  MediationTiers,
  MediationFinalite,
  MesureBudget,
  InsertionOrientation,
  InsertionAide,
  LogementFinal,
} from '@prisma/client'

import type { Person, Maraude, CenterVisit, MaraudePresence, SuiviMaraude, SuiviMaraudePersonne, SuiviMaraudeSituationInitiale, SuiviMaraudeSituationFinale } from '@prisma/client'

export type MaraudeWithPresences = Maraude & {
  presences: (MaraudePresence & { person: Person })[]
}

export type CenterVisitWithPerson = CenterVisit & { person: Person }

export type SuiviMaraudeComplet = SuiviMaraude & {
  personnes: (SuiviMaraudePersonne & { person: Person })[]
  situation_initiale: SuiviMaraudeSituationInitiale | null
  situation_finale: SuiviMaraudeSituationFinale | null
}
