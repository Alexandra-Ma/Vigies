import { z } from 'zod'
import { CreatePersonSchema } from './person.schema'

export const CreateRencontreSchema = z
  .object({
    maraude_id: z.uuid('maraude_id doit être un UUID valide'),
    person_ids: z.array(z.uuid()).default([]),
    new_persons: z.array(CreatePersonSchema).optional(),
    zone_id: z.uuid().optional(),
    prestation_ids: z.array(z.uuid()).default([]),
    observations: z.string().optional(),
  })
  .refine(
    (d) => d.person_ids.length > 0 || (d.new_persons?.length ?? 0) > 0,
    { error: 'Au moins une personne est requise' },
  )

export const UpdateRencontreSchema = z.object({
  zone_id: z.uuid().optional(),
  prestation_ids: z.array(z.uuid()).optional(),
  observations: z.string().optional(),
})

export const AddRencontrePersonnesSchema = z
  .object({
    person_ids: z.array(z.uuid()).default([]),
    new_persons: z.array(CreatePersonSchema).optional(),
  })
  .refine(
    (d) => d.person_ids.length > 0 || (d.new_persons?.length ?? 0) > 0,
    { error: 'Au moins une personne est requise' },
  )

export type CreateRencontreInput = z.infer<typeof CreateRencontreSchema>
export type UpdateRencontreInput = z.infer<typeof UpdateRencontreSchema>
export type AddRencontrePersonnesInput = z.infer<typeof AddRencontrePersonnesSchema>
