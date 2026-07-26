import { z } from 'zod'

export const CreateZoneSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export const UpdateZoneSchema = CreateZoneSchema.partial().extend({
  archived: z.boolean().optional(),
})

export const FindOrCreateZoneSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
})

export type CreateZoneInput = z.infer<typeof CreateZoneSchema>
export type UpdateZoneInput = z.infer<typeof UpdateZoneSchema>
export type FindOrCreateZoneInput = z.infer<typeof FindOrCreateZoneSchema>
