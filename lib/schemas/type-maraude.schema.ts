import { z } from 'zod'

export const CreateTypeMaraudeSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateTypeMaraudeSchema = CreateTypeMaraudeSchema.partial().extend({
  archived: z.boolean().optional(),
})

export type CreateTypeMaraudeInput = z.infer<typeof CreateTypeMaraudeSchema>
export type UpdateTypeMaraudeInput = z.infer<typeof UpdateTypeMaraudeSchema>
