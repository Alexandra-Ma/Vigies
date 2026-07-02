import { z } from 'zod'
import { TrancheAge, Origine } from '@prisma/client'

export const CreatePersonSchema = z
  .object({
    first_name: z.string().min(1).optional(),
    last_name: z.string().min(1).optional(),
    alias: z.string().min(1).optional(),
    description: z.string().optional(),
    sexe: z.enum(['H', 'F']).optional(),
    tranche_age: z.nativeEnum(TrancheAge).optional(),
    origine: z.nativeEnum(Origine).optional(),
  })
  .refine(
    (data) => data.first_name || data.last_name || data.alias || data.description,
    { message: 'Au moins un identifiant est requis : first_name, last_name, alias ou description' },
  )

export const UpdatePersonSchema = z.object({
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  alias: z.string().min(1).optional(),
  description: z.string().optional(),
  sexe: z.enum(['H', 'F']).optional(),
  tranche_age: z.nativeEnum(TrancheAge).optional().nullable(),
  origine: z.nativeEnum(Origine).optional().nullable(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
})

export const SearchPersonSchema = z.object({
  q: z.string().min(1, 'Le paramètre de recherche est requis'),
})

export type CreatePersonInput = z.infer<typeof CreatePersonSchema>
export type UpdatePersonInput = z.infer<typeof UpdatePersonSchema>
