import { z } from 'zod'

export const HabitatTypeEnum = z.enum([
  'RUE', 'SQUAT', 'HEBERGEMENT_URGENCE', 'HEBERGEMENT_ASSOCIATION',
  'HEBERGEMENT_TIERS', 'HOTEL_SOCIAL', 'LOGEMENT_INSALUBRE',
  'LOGEMENT_AUTONOME_FRAGILE', 'UNKNOWN',
])

export const HousingResultEnum = z.enum([
  'EN_COURS', 'HEBERGEMENT_STABLE', 'LOGEMENT_ADAPTE', 'LOGEMENT_AUTONOME',
  'RETOUR_FAMILLE', 'RUPTURE_SUIVI', 'DECEDE', 'TRANSFERT', 'INCONNU',
])

export const ThematicStatusEnum = z.enum(['TODO', 'EN_COURS', 'FAIT', 'BLOQUE'])

const thematic = ThematicStatusEnum.optional().default('TODO')

export const CreateSocialFollowUpSchema = z.object({
  initial_habitat_type: HabitatTypeEnum.optional().default('UNKNOWN'),
  final_housing_situation: HousingResultEnum.optional().default('EN_COURS'),
  opened_at: z.string().datetime({ offset: true }).optional(),
  general_notes: z.string().optional(),
})

export const UpdateSocialFollowUpSchema = z.object({
  initial_habitat_type: HabitatTypeEnum.optional(),
  final_housing_situation: HousingResultEnum.optional(),
  opened_at: z.string().datetime({ offset: true }).optional(),
  closed_at: z.string().datetime({ offset: true }).optional(),
  general_notes: z.string().optional(),
})

export const CloseFollowUpSchema = z.object({
  final_housing_situation: HousingResultEnum.exclude(['EN_COURS']),
})

export const UpsertSanteSchema = z.object({
  cpam_status: thematic,
  ame_status: thematic,
  mdph_status: thematic,
  addiction: thematic,
  vaccination: thematic,
  notes: z.string().optional(),
})

export const UpsertLogementSchema = z.object({
  siao_status: thematic,
  dalo_status: thematic,
  asll_status: thematic,
  habitat_adapte_status: thematic,
  notes: z.string().optional(),
})

export const UpsertBudgetSchema = z.object({
  banque_status: thematic,
  bdf_status: thematic,
  caf_status: thematic,
  pole_emploi_status: thematic,
  rsa_status: thematic,
  notes: z.string().optional(),
})

export const UpsertEnfanceSchema = z.object({
  placement_status: thematic,
  mesure_educative_status: thematic,
  notes: z.string().optional(),
})

export type CreateSocialFollowUpInput = z.infer<typeof CreateSocialFollowUpSchema>
export type UpdateSocialFollowUpInput = z.infer<typeof UpdateSocialFollowUpSchema>
export type UpsertSanteInput = z.infer<typeof UpsertSanteSchema>
export type UpsertLogementInput = z.infer<typeof UpsertLogementSchema>
export type UpsertBudgetInput = z.infer<typeof UpsertBudgetSchema>
export type UpsertEnfanceInput = z.infer<typeof UpsertEnfanceSchema>
