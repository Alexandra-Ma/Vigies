import { z } from 'zod'

export const CreateUserSchema = z.object({
  nom: z.string().min(1, 'Le nom est requis'),
  prenom: z.string().min(1, 'Le prénom est requis'),
  email: z.string().email('Email invalide'),
  role_id: z.string().uuid('role_id doit être un UUID valide'),
})

export const UpdateUserSchema = z.object({
  nom: z.string().min(1).optional(),
  prenom: z.string().min(1).optional(),
  role_id: z.string().uuid().optional(),
  statut: z.enum(['ACTIVE', 'DISABLED']).optional(),
})

export type CreateUserInput = z.infer<typeof CreateUserSchema>
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>
