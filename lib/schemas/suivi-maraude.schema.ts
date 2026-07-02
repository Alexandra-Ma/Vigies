import { z } from 'zod'
import {
  Sexe,
  TrancheAge,
  Origine,
  RessourceType,
  MesureType,
  SituationFamiliale,
  ZoneStationnement,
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
} from '@prisma/client'

const SuiviPersonneSchema = z.object({
  person_id: z.string().uuid(),
  sexe: z.nativeEnum(Sexe).optional(),
  tranche_age: z.nativeEnum(TrancheAge).optional(),
  origine: z.nativeEnum(Origine).optional(),
  ressources: z.array(z.nativeEnum(RessourceType)).optional(),
})

export const CreateSuiviMaraudeSchema = z.object({
  maraude_id: z.string().uuid().optional(),
  rencontre_id: z.string().uuid().optional(),
  date_debut: z.string().datetime({ offset: true }),
  mesures: z.array(z.nativeEnum(MesureType)).optional(),
  notes: z.string().optional(),
  personnes: z.array(SuiviPersonneSchema).min(1, 'Au moins une personne est requise'),
})

export const UpdateSuiviMaraudeSchema = z.object({
  date_sortie: z.string().datetime({ offset: true }).nullable().optional(),
  mesures: z.array(z.nativeEnum(MesureType)).optional(),
  notes: z.string().optional(),
})

// ── Situation par personne dans le suivi ─────────────────

export const UpdatePersonneSituationInitialeSchema = z.object({
  logement_ids: z.array(z.string().uuid()).optional(),
  situation_familiale: z.nativeEnum(SituationFamiliale).nullable().optional(),
  zones_stationnement: z.array(z.nativeEnum(ZoneStationnement)).optional(),
  notes: z.string().nullable().optional(),
})

export const UpdatePersonneSituationFinaleSchema = z.object({
  ressource_ids: z.array(z.string().uuid()).optional(),
  sante_acces_droits: z.array(z.nativeEnum(AccesDroits)).optional(),
  sante_acces_soins: z.array(z.nativeEnum(AccesSoins)).optional(),
  sante_prevention: z.array(z.nativeEnum(PreventionSante)).optional(),
  mesure_enfance_placement: z.boolean().optional(),
  mesure_enfance_educative: z.boolean().optional(),
  logement_asll_projet: z.array(z.nativeEnum(AsllProjet)).optional(),
  logement_asll_acces: z.array(z.nativeEnum(AsllAcces)).optional(),
  logement_asll_maintien: z.array(z.nativeEnum(AsllMaintien)).optional(),
  mediation_tiers: z.array(z.nativeEnum(MediationTiers)).optional(),
  mediation_finalite: z.array(z.nativeEnum(MediationFinalite)).optional(),
  budget_mesures: z.array(z.nativeEnum(MesureBudget)).optional(),
  insertion_orientation: z.array(z.nativeEnum(InsertionOrientation)).optional(),
  insertion_aides: z.array(z.nativeEnum(InsertionAide)).optional(),
  situation_finale_logement: z.nativeEnum(LogementFinal).nullable().optional(),
  notes: z.string().nullable().optional(),
})

// ── Personne dans un suivi ────────────────────────────────

export const UpdateSuiviPersonneSchema = z.object({
  sexe: z.nativeEnum(Sexe).nullable().optional(),
  tranche_age: z.nativeEnum(TrancheAge).nullable().optional(),
  origine: z.nativeEnum(Origine).nullable().optional(),
  ressources: z.array(z.nativeEnum(RessourceType)).optional(),
})

// ── Journal de bord ───────────────────────────────────────

export const CreateJournalEntrySchema = z.object({
  kind: z.nativeEnum(JournalKind),
  text: z.string().min(1),
  icon: z.string().optional(),
  theme_color: z.string().optional(),
  person_label: z.string().nullable().optional(),
})

// ── Accompagnement social ─────────────────────────────────

export const CreateAccompagnementSchema = z.object({
  theme: z.nativeEnum(AccompagnementTheme),
  groupe: z.string().min(1),
  mesure: z.string().min(1),
  statut: z.nativeEnum(AccompagnementStatut).optional(),
  note: z.string().nullable().optional(),
})

export const UpdateAccompagnementSchema = z.object({
  statut: z.nativeEnum(AccompagnementStatut).optional(),
  note: z.string().nullable().optional(),
})

// ── Types exportés ────────────────────────────────────────

export type CreateSuiviMaraudeInput = z.infer<typeof CreateSuiviMaraudeSchema>
export type UpdateSuiviMaraudeInput = z.infer<typeof UpdateSuiviMaraudeSchema>
export type UpdatePersonneSituationInitialeInput = z.infer<typeof UpdatePersonneSituationInitialeSchema>
export type UpdatePersonneSituationFinaleInput = z.infer<typeof UpdatePersonneSituationFinaleSchema>
export type UpdateSuiviPersonneInput = z.infer<typeof UpdateSuiviPersonneSchema>
export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntrySchema>
export type CreateAccompagnementInput = z.infer<typeof CreateAccompagnementSchema>
export type UpdateAccompagnementInput = z.infer<typeof UpdateAccompagnementSchema>
