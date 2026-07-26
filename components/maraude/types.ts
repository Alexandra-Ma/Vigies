export type MaraudePerson = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  sexe: string | null
  tranche_age_id: string | null
  origine: string | null
}

export type ZoneRef = { id: string; label: string }
export type PrestationOption = { id: string; label: string }

export type RencontreDTO = {
  id: string
  zone: ZoneRef | null
  prestations: PrestationOption[]
  observations: string | null
  personnes: { person_id: string; person: MaraudePerson }[]
}

export type SuiviRef = { id: string; rencontre_id: string | null }

export type MaraudeDTO = {
  id: string
  date: string
  start_time: string | null
  end_time: string | null
  zone: ZoneRef | null
  team_members: string[]
  rencontres: RencontreDTO[]
  suivis: SuiviRef[]
  active_suivis_by_person: Record<string, { suivi_id: string; maraude_id: string | null }>
}
