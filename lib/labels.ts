// Libellés SEXE / ORIGINE centralisés — typés sur les enums Prisma
// (la couverture des clés est garantie à la compilation).

import type { Sexe, Origine } from '@prisma/client'

export type Option<K extends string = string> = { id: K; label: string }

export function toOptions<K extends string>(labels: Record<K, string>): Option<K>[] {
  return (Object.keys(labels) as K[]).map((id) => ({ id, label: labels[id] }))
}

export const SEXE_LABELS: Record<Sexe, string> = { H: 'Homme', F: 'Femme' }
export const SEXE_LABELS_SHORT: Record<Sexe, string> = { H: 'H', F: 'F' }
export const SEXE_OPTIONS: Option<Sexe>[] = toOptions(SEXE_LABELS)

export const ORIGINE_LABELS: Record<Origine, string> = {
  NATIONALITE_FRANCAISE: 'Française',
  UE: 'UE',
  HORS_UE: 'Hors UE',
  ORIGINE_DEPARTEMENT: 'Dépt. 66',
  AUTRE_DEPARTEMENT: 'Autre dépt.',
}
export const ORIGINE_OPTIONS: Option<Origine>[] = toOptions(ORIGINE_LABELS)
