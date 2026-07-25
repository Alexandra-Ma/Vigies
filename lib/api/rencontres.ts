import type { Encounter, PersonneRencontree } from '@/lib/types'
import { apiPost, apiPatch } from './http'

// Mapping du code d'origine UI vers l'enum Prisma (frontière API).
const ORIGINE_TO_DB: Record<string, string> = {
  FR: 'NATIONALITE_FRANCAISE',
  UE: 'UE',
  'Hors-UE': 'HORS_UE',
}

export type NewPersonDraft = {
  alias?: string
  description?: string
  sexe?: 'H' | 'F'
  tranche_age_id?: string
  origine?: string
}

/**
 * Transforme une liste de personnes (brouillon UI) en payload d'ajout à une
 * rencontre : `person_ids` pour les existantes, `new_persons` pour les créations.
 */
export function buildRencontrePersonnes(personnes: PersonneRencontree[]): {
  person_ids: string[]
  new_persons: NewPersonDraft[]
} {
  const person_ids: string[] = []
  const new_persons: NewPersonDraft[] = []

  for (const p of personnes) {
    if (p.existingId) {
      person_ids.push(p.existingId)
      continue
    }
    const alias = p.alias && p.alias !== 'Inconnu·e' ? p.alias : undefined
    const draft: NewPersonDraft = {
      alias,
      description: alias ? undefined : `Rencontré·e le ${new Date().toLocaleDateString('fr-FR')}`,
    }
    if (p.sexe === 'F' || p.sexe === 'H') draft.sexe = p.sexe
    if (p.trancheAge) draft.tranche_age_id = p.trancheAge.id
    if (ORIGINE_TO_DB[p.origine]) draft.origine = ORIGINE_TO_DB[p.origine]
    new_persons.push(draft)
  }

  return { person_ids, new_persons }
}

export type ProcessRencontrePayload = {
  maraude_id: string
  date_debut: string
  observations?: string
  prestation_ids: string[]
  personnes: { person_id: string; sexe?: 'H' | 'F'; tranche_age_id?: string; origine?: string }[]
}

export function updateRencontre(
  id: string,
  patch: { prestation_ids?: string[]; observations?: string; zone_id?: string },
): Promise<unknown> {
  return apiPatch(`/api/rencontres/${id}`, patch)
}

export function addRencontrePersonnes(
  id: string,
  payload: { person_ids: string[]; new_persons: NewPersonDraft[] },
): Promise<unknown> {
  return apiPost(`/api/rencontres/${id}/personnes`, payload)
}

export function processRencontreSuivi(
  id: string,
  payload: ProcessRencontrePayload,
): Promise<{ created_suivi_id: string | null; updated_suivi_ids: string[] }> {
  return apiPost(`/api/rencontres/${id}/suivi`, payload)
}

/** Crée une rencontre par encounter non vide (POST /api/rencontres). Propage les erreurs. */
export async function saveEncounters(maraudeId: string, encounters: Encounter[]): Promise<void> {
  for (const enc of encounters) {
    const { person_ids, new_persons } = buildRencontrePersonnes(enc.personnes)
    if (person_ids.length === 0 && new_persons.length === 0) continue

    await apiPost('/api/rencontres', {
      maraude_id: maraudeId,
      person_ids,
      new_persons,
      prestation_ids: enc.presta,
      observations: enc.notes || undefined,
      zone_id: enc.zone?.id || undefined,
    })
  }
}
