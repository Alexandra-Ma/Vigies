import { z } from 'zod'
import { CreatePersonSchema } from './person.schema'

export const CreateCenterVisitSchema = z
  .object({
    person_ids:      z.array(z.string().uuid()).optional().default([]),
    new_persons:     z.array(CreatePersonSchema).optional().default([]),
    visit_date:      z.string().datetime({ offset: true }).optional(),
    request_object:  z.string().min(1, "L'objet de la demande est requis"),
    action_taken:    z.string().optional(),
    items_delivered: z.array(z.string()).default([]),
    staff_member:    z.string().min(1, 'Le nom du membre du staff est requis'),
    notes:           z.string().optional(),
  })
  .refine(
    data => (data.person_ids?.length ?? 0) + (data.new_persons?.length ?? 0) >= 1,
    { message: 'Au moins une personne est requise' },
  )

export const UpdateCenterVisitSchema = z.object({
  visit_date:      z.string().datetime({ offset: true }).optional(),
  request_object:  z.string().min(1).optional(),
  action_taken:    z.string().optional(),
  items_delivered: z.array(z.string()).optional(),
  staff_member:    z.string().min(1).optional(),
  notes:           z.string().optional(),
})

export type CreateCenterVisitInput = z.infer<typeof CreateCenterVisitSchema>
export type UpdateCenterVisitInput = z.infer<typeof UpdateCenterVisitSchema>
