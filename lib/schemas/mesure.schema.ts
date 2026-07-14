import { z } from 'zod'

export const CreateMesureThemeSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur hexadécimale invalide').optional(),
})

export const UpdateMesureThemeSchema = CreateMesureThemeSchema.partial().extend({
  archived: z.boolean().optional(),
})

export const CreateMesureCategorieSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  theme_id: z.string().uuid('theme_id doit être un UUID valide'),
  situation_finale: z.boolean().optional(),
})

export const UpdateMesureCategorieSchema = CreateMesureCategorieSchema.partial().extend({
  archived: z.boolean().optional(),
})

export const CreateMesureSchema = z.object({
  label: z.string().min(1, 'Le nom est requis'),
  categorie_id: z.string().uuid('categorie_id doit être un UUID valide'),
})

export const UpdateMesureSchema = CreateMesureSchema.partial().extend({
  archived: z.boolean().optional(),
})

export const ListMesureCategoriesQuerySchema = z.object({
  theme_id: z.string().uuid().optional(),
})

export const ListMesuresQuerySchema = z.object({
  categorie_id: z.string().uuid().optional(),
})

export type CreateMesureThemeInput = z.infer<typeof CreateMesureThemeSchema>
export type UpdateMesureThemeInput = z.infer<typeof UpdateMesureThemeSchema>
export type CreateMesureCategorieInput = z.infer<typeof CreateMesureCategorieSchema>
export type UpdateMesureCategorieInput = z.infer<typeof UpdateMesureCategorieSchema>
export type CreateMesureInput = z.infer<typeof CreateMesureSchema>
export type UpdateMesureInput = z.infer<typeof UpdateMesureSchema>
