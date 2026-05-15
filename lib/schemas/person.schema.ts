import { z } from 'zod'

export const GenderEnum = z.enum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN'])
export const AgeRangeEnum = z.enum(['UNDER_18', 'AGE_18_25', 'AGE_26_40', 'AGE_41_60', 'OVER_60', 'UNKNOWN'])
export const NationalityCategoryEnum = z.enum(['FRENCH', 'EU', 'NON_EU', 'UNKNOWN'])

export const CreatePersonSchema = z
  .object({
    first_name: z.string().min(1).optional(),
    last_name: z.string().min(1).optional(),
    alias: z.string().min(1).optional(),
    description: z.string().optional(),
    gender: GenderEnum.optional().default('UNKNOWN'),
    age_range: AgeRangeEnum.optional().default('UNKNOWN'),
    nationality_category: NationalityCategoryEnum.optional().default('UNKNOWN'),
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
  gender: GenderEnum.optional(),
  age_range: AgeRangeEnum.optional(),
  nationality_category: NationalityCategoryEnum.optional(),
})

export const SearchPersonSchema = z.object({
  q: z.string().min(1, 'Le paramètre de recherche est requis'),
})

export type CreatePersonInput = z.infer<typeof CreatePersonSchema>
export type UpdatePersonInput = z.infer<typeof UpdatePersonSchema>
