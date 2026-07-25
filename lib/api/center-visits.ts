import { apiPost } from './http'

export type NewVisitPerson = {
  alias?: string
  description?: string
  sexe?: 'H' | 'F'
  tranche_age_id?: string
  origine?: string
}

export type CenterVisitCreated = {
  id: number
  persons: { person_id: string; person: { id: string; alias: string | null; first_name: string | null; last_name: string | null } }[]
}

export function createCenterVisit(payload: {
  person_ids: string[]
  new_persons: NewVisitPerson[]
  prestation_ids: string[]
  notes?: string
  visit_date: string
}): Promise<CenterVisitCreated> {
  return apiPost<CenterVisitCreated>('/api/center-visits', payload)
}
