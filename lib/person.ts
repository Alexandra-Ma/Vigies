// Identité personne — source unique (remplace ~10 copies de personLabel / initials).

export type PersonNameFields = {
  alias?: string | null
  first_name?: string | null
  last_name?: string | null
}

/** alias sinon « Prénom Nom » sinon « Inconnu·e » */
export function personLabel(p: PersonNameFields): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length ? parts.join(' ') : 'Inconnu·e'
}

/** 2 initiales max, MAJUSCULES, à partir d'un label déjà résolu */
export function initialsOf(label: string): string {
  return label
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** Raccourci initialsOf(personLabel(p)) */
export function personInitials(p: PersonNameFields): string {
  return initialsOf(personLabel(p))
}

/** Initiales utilisateur (prénom[0] + nom[0]) */
export function userInitials(u: { prenom: string; nom: string }): string {
  return `${u.prenom[0] ?? ''}${u.nom[0] ?? ''}`.toUpperCase()
}
