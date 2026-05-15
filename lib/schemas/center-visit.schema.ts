import { z } from 'zod'
import { CreatePersonSchema } from './person.schema'

export const CreateCenterVisitSchema = z
  .object({
    person_id: z.string().uuid('person_id doit être un UUID valide').optional(),
    new_person: CreatePersonSchema.optional(),
    visit_date: z.string().datetime({ offset: true }).optional(),
    request_object: z.string().min(1, "L'objet de la demande est requis"),
    action_taken: z.string().optional(),
    items_delivered: z.array(z.string()).default([]),
    staff_member: z.string().min(1, 'Le nom du membre du staff est requis'),
    notes: z.string().optional(),
  })
  .refine((data) => data.person_id || data.new_person, {
    message: "Vous devez fournir soit un person_id existant, soit les données d'une nouvelle personne (new_person)",
  })

export const UpdateCenterVisitSchema = z.object({
  visit_date: z.string().datetime({ offset: true }).optional(),
  request_object: z.string().min(1).optional(),
  action_taken: z.string().optional(),
  items_delivered: z.array(z.string()).optional(),
  staff_member: z.string().min(1).optional(),
  notes: z.string().optional(),
})

export type CreateCenterVisitInput = z.infer<typeof CreateCenterVisitSchema>
export type UpdateCenterVisitInput = z.infer<typeof UpdateCenterVisitSchema>
