import { z } from 'zod'
import { CreatePersonSchema } from './person.schema'

export const CreateMaraudePresenceSchema = z
  .object({
    maraude_id: z.string().uuid('maraude_id doit être un UUID valide'),
    person_id: z.string().uuid('person_id doit être un UUID valide').optional(),
    new_person: CreatePersonSchema.optional(),
    location_specific: z.string().optional(),
    needs_identified: z.array(z.string()).default([]),
    services_provided: z.array(z.string()).default([]),
    referrals: z.string().optional(),
    observations: z.string().optional(),
  })
  .refine((data) => data.person_id || data.new_person, {
    message: "Vous devez fournir soit un person_id existant, soit les données d'une nouvelle personne (new_person)",
  })

export const UpdateMaraudePresenceSchema = z.object({
  location_specific: z.string().optional(),
  needs_identified: z.array(z.string()).optional(),
  services_provided: z.array(z.string()).optional(),
  referrals: z.string().optional(),
  observations: z.string().optional(),
})

export type CreateMaraudePresenceInput = z.infer<typeof CreateMaraudePresenceSchema>
export type UpdateMaraudePresenceInput = z.infer<typeof UpdateMaraudePresenceSchema>
