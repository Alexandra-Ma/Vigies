import { z } from 'zod'

export const CreateMaraudeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)'),
  start_time: z.string().datetime({ offset: true }).optional(),
  end_time: z.string().datetime({ offset: true }).optional(),
  zone_id: z.string().uuid().optional(),
  team_members: z.array(z.string().min(1)).default([]),
  vehicle_id: z.string().optional(),
  planned_route: z.string().optional(),
  general_notes: z.string().optional(),
})

export const UpdateMaraudeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)').optional(),
  start_time: z.string().datetime({ offset: true }).optional(),
  end_time: z.string().datetime({ offset: true }).nullable().optional(),
  zone_id: z.string().uuid().optional(),
  team_members: z.array(z.string().min(1)).optional(),
  vehicle_id: z.string().optional(),
  planned_route: z.string().optional(),
  general_notes: z.string().optional(),
})

export type CreateMaraudeInput = z.infer<typeof CreateMaraudeSchema>
export type UpdateMaraudeInput = z.infer<typeof UpdateMaraudeSchema>
