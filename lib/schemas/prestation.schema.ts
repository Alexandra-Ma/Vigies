import { z } from 'zod'

export const PRESTATION_ICON_NAMES = [
  'Coffee', 'Utensils', 'BedDouble', 'Shirt', 'Sparkles', 'Droplets',
  'RefreshCw', 'Pill', 'Stethoscope', 'Heart', 'FileText', 'Mail',
  'Phone', 'Compass', 'Home', 'UserPlus',
] as const

export const PrestationIconEnum = z.enum(PRESTATION_ICON_NAMES)
export const PrestationContextEnum = z.enum(['maraude', 'centre'])

export const CreatePrestationSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  icon: PrestationIconEnum,
  categorie_id: z.string().uuid('categorie_id doit être un UUID valide'),
  contexts: z.array(PrestationContextEnum).min(1, 'Au moins un contexte requis'),
  active: z.boolean().optional(),
})

export const UpdatePrestationSchema = CreatePrestationSchema.partial()

export const ListPrestationsQuerySchema = z.object({
  context: PrestationContextEnum.optional(),
  categorie_id: z.string().uuid().optional(),
})

export const CreatePrestationCategorieSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur hexadécimale invalide'),
})

export const UpdatePrestationCategorieSchema = CreatePrestationCategorieSchema.partial()

export type PrestationContext = z.infer<typeof PrestationContextEnum>
export type CreatePrestationInput = z.infer<typeof CreatePrestationSchema>
export type UpdatePrestationInput = z.infer<typeof UpdatePrestationSchema>
export type CreatePrestationCategorieInput = z.infer<typeof CreatePrestationCategorieSchema>
export type UpdatePrestationCategorieInput = z.infer<typeof UpdatePrestationCategorieSchema>
