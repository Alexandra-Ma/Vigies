// ─── Types UI (présentation, données mock) ─────────────────────────────────

export type TypeInteraction = 'maraude' | 'centre'

export interface ReferentielItem {
  id: string
  label: string
}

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

export interface PersonneRencontree {
  tempId: string
  alias: string
  sexe: string
  trancheAge: ReferentielItem | null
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
  zone?: { id: string; label: string } | null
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
  SuiviPersonneSituation,
  SuiviJournalEntry,
  SuiviRencontreEvent,
  SuiviPersonneAccompagnement,
  // Référentiels nouveaux
  Utilisateur,
  Logement,
  RessourceFinanciere,
  TrancheAge,
  SituationFamiliale,
  TypeMaraude,
  Zone,
  MesureTheme,
  MesureCategorie,
  Mesure,
  MesureStatut,
  PrestationCategorie,
  Prestation,
  AuditLog,
  // Enums existants
  Sexe,
  Origine,
  SituationMoment,
  JournalKind,
  // Enum nouveau
  AuditAction,
  PrestationContexte,
} from '@prisma/client'

import type {
  Person,
  Maraude,
  CenterVisit,
  Rencontre,
  RencontrePersonne,
  SuiviMaraude,
  SuiviMaraudePersonne,
  SuiviPersonneSituation,
  Logement,
  RessourceFinanciere,
  Zone,
  SituationFamiliale,
  Mesure,
  MesureTheme,
  MesureCategorie,
} from '@prisma/client'

export type RencontreWithPersonnes = Rencontre & {
  personnes: (RencontrePersonne & { person: Person })[]
}

export type MaraudeWithRencontres = Maraude & {
  rencontres: RencontreWithPersonnes[]
}

export type CenterVisitWithPerson = CenterVisit & { person: Person }

export type SuiviPersonneSituationComplet = SuiviPersonneSituation & {
  logements: Logement[]
  ressources: RessourceFinanciere[]
  zones_stationnement: Zone[]
  situation_familiale: SituationFamiliale | null
  mesures: Mesure[]
}

export type SuiviMaraudePersonneComplet = SuiviMaraudePersonne & {
  person: Person
  situations: SuiviPersonneSituationComplet[]
}

export type SuiviMaraudeComplet = SuiviMaraude & {
  personnes: SuiviMaraudePersonneComplet[]
}

export type MesureWithCategorie = Mesure & {
  categorie: MesureCategorie & { theme: MesureTheme }
}
