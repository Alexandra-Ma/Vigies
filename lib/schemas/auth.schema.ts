import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

export const SetPasswordSchema = z.object({
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
})

export type LoginInput = z.infer<typeof LoginSchema>
export type SetPasswordInput = z.infer<typeof SetPasswordSchema>
