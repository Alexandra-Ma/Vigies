import { z } from 'zod'

export const CreateTrancheAgeSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateTrancheAgeSchema = CreateTrancheAgeSchema.partial().extend({
  archived: z.boolean().optional(),
})

export type CreateTrancheAgeInput = z.infer<typeof CreateTrancheAgeSchema>
export type UpdateTrancheAgeInput = z.infer<typeof UpdateTrancheAgeSchema>
