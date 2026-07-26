import { z } from 'zod'

export const CreateRessourceFinanciereSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateRessourceFinanciereSchema = CreateRessourceFinanciereSchema.partial().extend({
  archived: z.boolean().optional(),
})

export type CreateRessourceFinanciereInput = z.infer<typeof CreateRessourceFinanciereSchema>
export type UpdateRessourceFinanciereInput = z.infer<typeof UpdateRessourceFinanciereSchema>
