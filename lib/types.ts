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
  // Entités principales
  Person,
  Maraude,
  CenterVisit,
  Rencontre,
  RencontrePersonne,
  SocialAction,
  SuiviMaraude,
  SuiviMaraudePersonne,
  SuiviPersonneSituationInitiale,
  SuiviPersonneSituationFinale,
  SuiviJournalEntry,
  SuiviPersonneAccompagnement,
  // Référentiels nouveaux
  Utilisateur,
  Logement,
  RessourceFinanciere,
  MesureTheme,
  MesureCategorie,
  Mesure,
  MesureStatut,
  PersonneSituation,
  AuditLog,
  // Enums existants
  ActionType,
  Sexe,
  TrancheAge,
  Origine,
  MesureType,
  SituationFamiliale,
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
  AccompagnementTheme,
  AccompagnementStatut,
  JournalKind,
  // Enum nouveau
  AuditAction,
} from '@prisma/client'

import type {
  Person,
  Maraude,
  CenterVisit,
  Rencontre,
  RencontrePersonne,
  SuiviMaraude,
  SuiviMaraudePersonne,
  SuiviPersonneSituationInitiale,
  SuiviPersonneSituationFinale,
  Logement,
  RessourceFinanciere,
  MesureTheme,
  MesureCategorie,
  Mesure,
} from '@prisma/client'

export type RencontreWithPersonnes = Rencontre & {
  personnes: (RencontrePersonne & { person: Person })[]
}

export type MaraudeWithRencontres = Maraude & {
  rencontres: RencontreWithPersonnes[]
}

export type CenterVisitWithPerson = CenterVisit & { person: Person }

export type SuiviPersonneSituationInitialeComplet = SuiviPersonneSituationInitiale & {
  logements: Logement[]
}

export type SuiviPersonneSituationFinaleComplet = SuiviPersonneSituationFinale & {
  ressources: RessourceFinanciere[]
}

export type SuiviMaraudePersonneComplet = SuiviMaraudePersonne & {
  person: Person
  situation_initiale: SuiviPersonneSituationInitialeComplet | null
  situation_finale: SuiviPersonneSituationFinaleComplet | null
}

export type SuiviMaraudeComplet = SuiviMaraude & {
  personnes: SuiviMaraudePersonneComplet[]
}

export type MesureWithCategorie = Mesure & {
  categorie: MesureCategorie & { theme: MesureTheme }
}
