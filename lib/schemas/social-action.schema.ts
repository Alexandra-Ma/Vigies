import { z } from 'zod'

export const ActionTypeEnum = z.enum([
  'AIDE_CV', 'MEDIATION_BAILLEUR', 'APPEL_115', 'ORIENTATION_SIAO',
  'DEMANDE_DALO', 'AIDE_ADMINISTRATIVE', 'MEDIATION_MEDICALE',
  'MISE_EN_RELATION', 'SUIVI_TELEPHONIQUE', 'VISITE', 'AUTRE',
])

export const CreateSocialActionSchema = z.object({
  person_id: z.string().uuid('person_id doit être un UUID valide'),
  action_date: z.string().datetime({ offset: true }).optional(),
  action_type: ActionTypeEnum,
  description: z.string().min(1, 'La description est requise'),
  outcome: z.string().optional(),
  next_step: z.string().optional(),
  maraude_presence_id: z.string().uuid().optional(),
  center_visit_id: z.number().int().positive().optional(),
})

export const UpdateSocialActionSchema = z.object({
  action_date: z.string().datetime({ offset: true }).optional(),
  action_type: ActionTypeEnum.optional(),
  description: z.string().min(1).optional(),
  outcome: z.string().optional(),
  next_step: z.string().optional(),
})

export const ListSocialActionsQuerySchema = z.object({
  person_id: z.string().uuid().optional(),
  action_type: ActionTypeEnum.optional(),
})

export type ActionType = z.infer<typeof ActionTypeEnum>
export type CreateSocialActionInput = z.infer<typeof CreateSocialActionSchema>
export type UpdateSocialActionInput = z.infer<typeof UpdateSocialActionSchema>
