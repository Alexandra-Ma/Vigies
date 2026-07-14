import { z } from 'zod'
import {
  Sexe,
  Origine,
  JournalKind,
} from '@prisma/client'

const SuiviPersonneSchema = z.object({
  person_id: z.string().uuid(),
  sexe: z.nativeEnum(Sexe).optional(),
  tranche_age_id: z.string().uuid().optional(),
  origine: z.nativeEnum(Origine).optional(),
  ressource_ids: z.array(z.string().uuid()).optional(),
})

export const CreateSuiviMaraudeSchema = z.object({
  maraude_id: z.string().uuid().optional(),
  rencontre_id: z.string().uuid().optional(),
  date_debut: z.string().datetime({ offset: true }),
  type_maraude_ids: z.array(z.string().uuid()).optional(),
  notes: z.string().optional(),
  personnes: z.array(SuiviPersonneSchema).min(1, 'Au moins une personne est requise'),
})

export const UpdateSuiviMaraudeSchema = z.object({
  date_sortie: z.string().datetime({ offset: true }).nullable().optional(),
  type_maraude_ids: z.array(z.string().uuid()).optional(),
  notes: z.string().optional(),
})

// ── Situation par personne dans le suivi (snapshot unifié) ─
// Même schéma aux deux moments (INITIALE/FINALE) ; le moment vient de la route.

export const UpdatePersonneSituationSchema = z.object({
  logement_ids: z.array(z.string().uuid()).optional(),
  ressource_ids: z.array(z.string().uuid()).optional(),
  situation_familiale_id: z.string().uuid().nullable().optional(),
  zones_stationnement: z.array(z.string().uuid()).optional(),
  mesure_ids: z.array(z.string().uuid()).optional(),
  notes: z.string().nullable().optional(),
})

// ── Personne dans un suivi ────────────────────────────────

export const UpdateSuiviPersonneSchema = z.object({
  sexe: z.nativeEnum(Sexe).nullable().optional(),
  tranche_age_id: z.string().uuid().nullable().optional(),
  origine: z.nativeEnum(Origine).nullable().optional(),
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
  mesure_id: z.string().uuid(),
  statut_id: z.string().uuid().optional(),
  note: z.string().nullable().optional(),
})

export const UpdateAccompagnementSchema = z.object({
  statut_id: z.string().uuid().optional(),
  note: z.string().nullable().optional(),
})

// ── Types exportés ────────────────────────────────────────

export type CreateSuiviMaraudeInput = z.infer<typeof CreateSuiviMaraudeSchema>
export type UpdateSuiviMaraudeInput = z.infer<typeof UpdateSuiviMaraudeSchema>
export type UpdatePersonneSituationInput = z.infer<typeof UpdatePersonneSituationSchema>
export type UpdateSuiviPersonneInput = z.infer<typeof UpdateSuiviPersonneSchema>
export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntrySchema>
export type CreateAccompagnementInput = z.infer<typeof CreateAccompagnementSchema>
export type UpdateAccompagnementInput = z.infer<typeof UpdateAccompagnementSchema>
