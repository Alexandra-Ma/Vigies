import { z } from 'zod'

export const CreateSituationFamilialeSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateSituationFamilialeSchema = CreateSituationFamilialeSchema.partial().extend({
  archived: z.boolean().optional(),
})

export type CreateSituationFamilialeInput = z.infer<typeof CreateSituationFamilialeSchema>
export type UpdateSituationFamilialeInput = z.infer<typeof UpdateSituationFamilialeSchema>
