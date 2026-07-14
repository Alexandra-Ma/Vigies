import { z } from 'zod'

export const CreateMesureStatutSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  color: z.string().nullable().optional(),
  sort_order: z.number().int().optional(),
  is_default: z.boolean().optional(),
  is_terminal: z.boolean().optional(),
  is_published: z.boolean().optional(),
})

export const UpdateMesureStatutSchema = CreateMesureStatutSchema.partial()

export type CreateMesureStatutInput = z.infer<typeof CreateMesureStatutSchema>
export type UpdateMesureStatutInput = z.infer<typeof UpdateMesureStatutSchema>
