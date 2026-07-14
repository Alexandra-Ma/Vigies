import { z } from 'zod'

export const CreateSocialActionSchema = z.object({
  person_id: z.string().uuid('person_id doit être un UUID valide'),
  action_date: z.string().datetime({ offset: true }).optional(),
  description: z.string().min(1, 'La description est requise'),
  outcome: z.string().optional(),
  next_step: z.string().optional(),
  rencontre_id: z.string().uuid().optional(),
  center_visit_id: z.number().int().positive().optional(),
})

export const UpdateSocialActionSchema = z.object({
  action_date: z.string().datetime({ offset: true }).optional(),
  description: z.string().min(1).optional(),
  outcome: z.string().optional(),
  next_step: z.string().optional(),
})

export const ListSocialActionsQuerySchema = z.object({
  person_id: z.string().uuid().optional(),
})

export type CreateSocialActionInput = z.infer<typeof CreateSocialActionSchema>
export type UpdateSocialActionInput = z.infer<typeof UpdateSocialActionSchema>
