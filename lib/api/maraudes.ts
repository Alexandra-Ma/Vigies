import type { CreateMaraudeInput, UpdateMaraudeInput } from '@/lib/schemas/maraude.schema'
import { apiPost, apiPatch } from './http'

export function createMaraude(data: CreateMaraudeInput): Promise<{ id: string }> {
  return apiPost<{ id: string }>('/api/maraudes', data)
}

export function updateMaraude(id: string, data: UpdateMaraudeInput): Promise<{ id: string }> {
  return apiPatch<{ id: string }>(`/api/maraudes/${id}`, data)
}
