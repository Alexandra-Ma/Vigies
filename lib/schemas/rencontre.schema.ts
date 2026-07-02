import { z } from 'zod'
import { CreatePersonSchema } from './person.schema'

export const CreateRencontreSchema = z
  .object({
    maraude_id: z.string().uuid('maraude_id doit être un UUID valide'),
    person_ids: z.array(z.string().uuid()).default([]),
    new_persons: z.array(CreatePersonSchema).optional(),
    location_specific: z.string().optional(),
    needs_identified: z.array(z.string()).default([]),
    services_provided: z.array(z.string()).default([]),
    referrals: z.string().optional(),
    observations: z.string().optional(),
  })
  .refine(
    (d) => d.person_ids.length > 0 || (d.new_persons?.length ?? 0) > 0,
    { message: 'Au moins une personne est requise' },
  )

export const UpdateRencontreSchema = z.object({
  location_specific: z.string().optional(),
  needs_identified: z.array(z.string()).optional(),
  services_provided: z.array(z.string()).optional(),
  referrals: z.string().optional(),
  observations: z.string().optional(),
})

export type CreateRencontreInput = z.infer<typeof CreateRencontreSchema>
export type UpdateRencontreInput = z.infer<typeof UpdateRencontreSchema>
