import { z } from 'zod'

export const CreateLogementSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateLogementSchema = CreateLogementSchema.partial().extend({
  archived: z.boolean().optional(),
})

export type CreateLogementInput = z.infer<typeof CreateLogementSchema>
export type UpdateLogementInput = z.infer<typeof UpdateLogementSchema>
