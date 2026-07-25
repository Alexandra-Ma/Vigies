import type { Person } from '@/lib/types'
import type { CreatePersonInput, UpdatePersonInput } from '@/lib/schemas/person.schema'
import { apiGet, apiPost, apiPatch } from './http'

export function searchPersons(q: string): Promise<Person[]> {
  return apiGet<Person[]>(`/api/persons/search?q=${encodeURIComponent(q)}`)
}

export function createPerson(data: CreatePersonInput): Promise<Person> {
  return apiPost<Person>('/api/persons', data)
}

export function updatePerson(id: string, data: UpdatePersonInput): Promise<Person> {
  return apiPatch<Person>(`/api/persons/${id}`, data)
}
