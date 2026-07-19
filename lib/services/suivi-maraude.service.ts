import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { getCurrentUser } from '@/lib/auth/dal'
import { addJournalEntry } from '@/lib/services/suivi-journal.service'
import { Prisma, type SituationMoment } from '@prisma/client'
import type {
  CreateSuiviMaraudeInput,
  UpdateSuiviMaraudeInput,
  UpdatePersonneSituationInput,
  UpdateSuiviPersonneInput,
  CreateAccompagnementInput,
  UpdateAccompagnementInput,
  AddRencontreEventInput,
  ProcessRencontreSuiviInput,
} from '@/lib/schemas/suivi-maraude.schema'

const situationInclude = {
  logements: true,
  ressources: true,
  situation_familiale: true,
  zones_stationnement: true,
  mesures: { include: { categorie: { include: { theme: true } } } },
}

const suiviInclude = {
  personnes: {
    include: {
      person: true,
      tranche_age: true,
      situations: { include: situationInclude },
    },
  },
  maraude: true,
  types_maraude: true,
}

export async function createSuivi(data: CreateSuiviMaraudeInput) {
  const personIds = data.personnes.map((p) => p.person_id)

  const conflits = await prisma.suiviMaraudePersonne.findMany({
    where: {
      person_id: { in: personIds },
      suivi: { date_sortie: null },
    },
    include: { person: { select: { id: true, first_name: true, last_name: true } } },
  })

  if (conflits.length > 0) {
    const noms = conflits
      .map((c) => c.person.first_name ?? c.person.id)
      .join(', ')
    throw new AppError(409, `Ces personnes ont déjà un suivi actif : ${noms}`)
  }

  const suivi = await prisma.suiviMaraude.create({
    data: {
      ...(data.maraude_id ? { maraude: { connect: { id: data.maraude_id } } } : {}),
      ...(data.rencontre_id ? { rencontre: { connect: { id: data.rencontre_id } } } : {}),
      date_debut: new Date(data.date_debut),
      types_maraude: { connect: (data.type_maraude_ids ?? []).map((id) => ({ id })) },
      notes: data.notes,
      personnes: {
        create: data.personnes.map((p) => ({
          person_id: p.person_id,
          sexe: p.sexe,
          tranche_age_id: p.tranche_age_id,
          origine: p.origine,
          situations: {
            create: [{
              moment: 'INITIALE',
              ressources: { connect: (p.ressource_ids ?? []).map((id) => ({ id })) },
            }],
          },
        })),
      },
    },
    include: suiviInclude,
  })

  // Enregistre la rencontre d'ouverture comme premier évènement (stats uniformes).
  await addRencontreEvent(
    suivi.id,
    {
      maraude_id: data.maraude_id,
      rencontre_id: data.rencontre_id,
      prestation_ids: data.prestation_ids ?? [],
      observations: data.notes,
    },
    { isOrigin: true },
  )

  return suivi
}

// ── Évènements de rencontre rattachés à un suivi ──────────

const rencontreEventInclude = {
  prestations: { select: { id: true, label: true } },
  maraude: { select: { id: true, date: true } },
} satisfies Prisma.SuiviRencontreEventInclude

export async function listRencontreEvents(suiviId: string) {
  return prisma.suiviRencontreEvent.findMany({
    where: { suivi_id: suiviId },
    orderBy: { created_at: 'asc' },
    include: rencontreEventInclude,
  })
}

export type ActiveSuiviRef = { suivi_id: string; maraude_id: string | null; date_debut: Date }

// Mappe chaque person_id vers son suivi actif (date_sortie null), le plus récent si plusieurs.
export async function findActiveSuivisForPersons(
  personIds: string[],
): Promise<Map<string, ActiveSuiviRef>> {
  const map = new Map<string, ActiveSuiviRef>()
  if (personIds.length === 0) return map

  const links = await prisma.suiviMaraudePersonne.findMany({
    where: { person_id: { in: personIds }, suivi: { date_sortie: null } },
    select: {
      person_id: true,
      suivi: { select: { id: true, maraude_id: true, date_debut: true } },
    },
    orderBy: { suivi: { date_debut: 'desc' } },
  })

  for (const l of links) {
    if (!map.has(l.person_id)) {
      map.set(l.person_id, {
        suivi_id: l.suivi.id,
        maraude_id: l.suivi.maraude_id,
        date_debut: l.suivi.date_debut,
      })
    }
  }
  return map
}

function buildRencontreText(event: {
  maraude: { date: Date } | null
  prestations: { label: string }[]
}): string {
  const date = (event.maraude?.date ?? new Date()).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
  const parts = [`Nouvelle rencontre · ${date}`]
  if (event.prestations.length > 0) {
    parts.push(event.prestations.map((p) => p.label).join(', '))
  }
  return parts.join(' · ')
}

// person_id -> libellé lisible (alias, sinon prénom + nom).
async function buildPersonLabels(personIds: string[]): Promise<Map<string, string>> {
  const persons = await prisma.person.findMany({
    where: { id: { in: personIds } },
    select: { id: true, alias: true, first_name: true, last_name: true },
  })
  const map = new Map<string, string>()
  for (const p of persons) {
    const label = p.alias || [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Inconnu·e'
    map.set(p.id, label)
  }
  return map
}

// Ajoute un évènement structuré à un suivi. Idempotent : un doublon (même rencontre)
// renvoie l'évènement existant plutôt que d'échouer.
export async function addRencontreEvent(
  suiviId: string,
  data: AddRencontreEventInput,
  opts?: { isOrigin?: boolean; personLabel?: string },
) {
  const session = await getCurrentUser().catch(() => null)
  try {
    const event = await prisma.suiviRencontreEvent.create({
      data: {
        suivi_id: suiviId,
        maraude_id: data.maraude_id ?? null,
        rencontre_id: data.rencontre_id ?? null,
        observations: data.observations ?? null,
        is_origin: opts?.isOrigin ?? false,
        utilisateur_id: session?.user.id ?? null,
        prestations: { connect: (data.prestation_ids ?? []).map((id) => ({ id })) },
      },
      include: rencontreEventInclude,
    })

    // L'ouverture est déjà tracée par le suivi lui-même : pas d'entrée journal.
    if (!opts?.isOrigin) {
      await addJournalEntry(suiviId, {
        kind: 'RENCONTRE',
        text: buildRencontreText(event),
        icon: 'MapPin',
        person_label: opts?.personLabel ?? null,
      })
    }
    return event
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002' &&
      data.rencontre_id
    ) {
      return prisma.suiviRencontreEvent.findUnique({
        where: { suivi_id_rencontre_id: { suivi_id: suiviId, rencontre_id: data.rencontre_id } },
        include: rencontreEventInclude,
      })
    }
    throw e
  }
}

// « Traiter séparément » : ajoute l'évènement aux suivis actifs des personnes concernées,
// et crée un nouveau suivi pour les personnes sans suivi actif.
export async function processRencontreSuivi(input: ProcessRencontreSuiviInput) {
  const personIds = input.personnes.map((p) => p.person_id)
  const active = await findActiveSuivisForPersons(personIds)
  const labelOf = await buildPersonLabels(personIds)

  const bySuivi = new Map<string, typeof input.personnes>()
  const newcomers: typeof input.personnes = []
  for (const p of input.personnes) {
    const ref = active.get(p.person_id)
    if (ref) bySuivi.set(ref.suivi_id, [...(bySuivi.get(ref.suivi_id) ?? []), p])
    else newcomers.push(p)
  }

  const updated_suivi_ids: string[] = []
  for (const [suiviId, persons] of bySuivi) {
    await addRencontreEvent(
      suiviId,
      {
        maraude_id: input.maraude_id,
        rencontre_id: input.rencontre_id,
        prestation_ids: input.prestation_ids,
        observations: input.observations,
      },
      { personLabel: persons.map((p) => labelOf.get(p.person_id) ?? 'Inconnu·e').join(', ') },
    )
    updated_suivi_ids.push(suiviId)
  }

  let created_suivi_id: string | null = null
  if (newcomers.length > 0) {
    const suivi = await createSuivi({
      maraude_id: input.maraude_id,
      rencontre_id: input.rencontre_id,
      date_debut: input.date_debut,
      prestation_ids: input.prestation_ids,
      notes: input.observations,
      personnes: newcomers,
    })
    created_suivi_id = suivi.id
  }

  return { created_suivi_id, updated_suivi_ids }
}

export async function getSuivi(id: string) {
  const suivi = await prisma.suiviMaraude.findUnique({
    where: { id },
    include: suiviInclude,
  })
  if (!suivi) throw new AppError(404, 'Suivi maraude non trouvé')
  return suivi
}

export async function listSuivis(filters?: {
  person_id?: string
  actif?: boolean
  maraude_id?: string
}) {
  return prisma.suiviMaraude.findMany({
    where: {
      ...(filters?.maraude_id && { maraude_id: filters.maraude_id }),
      ...(filters?.actif === true && { date_sortie: null }),
      ...(filters?.actif === false && { date_sortie: { not: null } }),
      ...(filters?.person_id && {
        personnes: { some: { person_id: filters.person_id } },
      }),
    },
    include: {
      personnes: { include: { person: true } },
      types_maraude: true,
    },
    orderBy: { date_debut: 'desc' },
  })
}

export async function closeSuivi(id: string, data: UpdateSuiviMaraudeInput) {
  await getSuivi(id)
  return prisma.suiviMaraude.update({
    where: { id },
    data: {
      ...(data.date_sortie !== undefined && {
        date_sortie: data.date_sortie ? new Date(data.date_sortie) : null,
      }),
      ...(data.type_maraude_ids !== undefined && {
        types_maraude: { set: data.type_maraude_ids.map((id) => ({ id })) },
      }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
    include: suiviInclude,
  })
}

// ── Situation par personne (snapshot unifié) ─────────────

export async function upsertPersonneSituation(
  suiviId: string,
  personId: string,
  moment: SituationMoment,
  data: UpdatePersonneSituationInput,
) {
  await assertPersonneExists(suiviId, personId)

  const logementConnect = (data.logement_ids ?? []).map((id) => ({ id }))
  const ressourceConnect = (data.ressource_ids ?? []).map((id) => ({ id }))
  const zoneConnect = (data.zones_stationnement ?? []).map((id) => ({ id }))
  const mesureConnect = (data.mesure_ids ?? []).map((id) => ({ id }))

  return prisma.suiviPersonneSituation.upsert({
    where: { suivi_id_person_id_moment: { suivi_id: suiviId, person_id: personId, moment } },
    create: {
      suivi_id: suiviId,
      person_id: personId,
      moment,
      situation_familiale_id: data.situation_familiale_id ?? null,
      notes: data.notes ?? null,
      logements: { connect: logementConnect },
      ressources: { connect: ressourceConnect },
      zones_stationnement: { connect: zoneConnect },
      mesures: { connect: mesureConnect },
    },
    update: {
      ...(data.situation_familiale_id !== undefined && { situation_familiale_id: data.situation_familiale_id }),
      ...(data.notes !== undefined && { notes: data.notes }),
      ...(data.logement_ids !== undefined && { logements: { set: logementConnect } }),
      ...(data.ressource_ids !== undefined && { ressources: { set: ressourceConnect } }),
      ...(data.zones_stationnement !== undefined && { zones_stationnement: { set: zoneConnect } }),
      ...(data.mesure_ids !== undefined && { mesures: { set: mesureConnect } }),
    },
    include: situationInclude,
  })
}

// Situation « courante » d'une personne = snapshot le plus récent (index [person_id, captured_at]).
export async function getLatestSituation(personId: string) {
  return prisma.suiviPersonneSituation.findFirst({
    where: { person_id: personId },
    orderBy: { captured_at: 'desc' },
    include: situationInclude,
  })
}

// ── Personne dans un suivi ────────────────────────────────

export async function updatePersonne(
  suiviId: string,
  personId: string,
  data: UpdateSuiviPersonneInput,
) {
  const suivi = await prisma.suiviMaraude.findUnique({
    where: { id: suiviId },
    include: { personnes: { where: { person_id: personId } } },
  })
  if (!suivi) throw new AppError(404, 'Suivi maraude non trouvé')
  if (suivi.personnes.length === 0) throw new AppError(404, 'Personne non trouvée dans ce suivi')

  return prisma.suiviMaraudePersonne.update({
    where: { suivi_id_person_id: { suivi_id: suiviId, person_id: personId } },
    data: {
      ...(data.sexe !== undefined && { sexe: data.sexe }),
      ...(data.tranche_age_id !== undefined && { tranche_age_id: data.tranche_age_id }),
      ...(data.origine !== undefined && { origine: data.origine }),
    },
    include: { person: true, tranche_age: true },
  })
}

export async function removePersonne(suiviId: string, personId: string) {
  const suivi = await prisma.suiviMaraude.findUnique({
    where: { id: suiviId },
    include: { personnes: true },
  })
  if (!suivi) throw new AppError(404, 'Suivi maraude non trouvé')

  const existe = suivi.personnes.some((p) => p.person_id === personId)
  if (!existe) throw new AppError(404, 'Personne non trouvée dans ce suivi')

  if (suivi.personnes.length === 1) {
    throw new AppError(400, 'Impossible de supprimer la dernière personne du suivi')
  }

  await prisma.suiviMaraudePersonne.delete({
    where: { suivi_id_person_id: { suivi_id: suiviId, person_id: personId } },
  })
}

// ── Accompagnement social ─────────────────────────────────

const accompagnementInclude = {
  mesure: { include: { categorie: { include: { theme: true } } } },
  statut: true,
}

async function assertPersonneExists(suiviId: string, personId: string) {
  const lien = await prisma.suiviMaraudePersonne.findUnique({
    where: { suivi_id_person_id: { suivi_id: suiviId, person_id: personId } },
    select: { suivi_id: true },
  })
  if (!lien) throw new AppError(404, 'Personne non trouvée dans ce suivi')
}

export async function listAccompagnement(suiviId: string, personId: string) {
  await assertPersonneExists(suiviId, personId)
  return prisma.suiviPersonneAccompagnement.findMany({
    where: { suivi_id: suiviId, person_id: personId },
    orderBy: { created_at: 'asc' },
    include: accompagnementInclude,
  })
}

export async function createAccompagnement(
  suiviId: string,
  personId: string,
  data: CreateAccompagnementInput,
) {
  await assertPersonneExists(suiviId, personId)
  const mesure = await prisma.mesure.findUnique({ where: { id: data.mesure_id } })
  if (!mesure || mesure.archived) throw new AppError(404, 'Mesure non trouvée')
  const statutId = data.statut_id ?? (await resolveDefaultStatutId())
  return prisma.suiviPersonneAccompagnement.create({
    data: {
      suivi_id: suiviId,
      person_id: personId,
      mesure_id: data.mesure_id,
      statut_entite_id: statutId,
      note: data.note ?? null,
    },
    include: accompagnementInclude,
  })
}

// Statut appliqué par défaut à l'engagement : celui marqué `is_default`,
// sinon le premier par ordre d'affichage.
async function resolveDefaultStatutId() {
  const statut =
    (await prisma.mesureStatut.findFirst({ where: { is_default: true }, orderBy: { sort_order: 'asc' } })) ??
    (await prisma.mesureStatut.findFirst({ orderBy: { sort_order: 'asc' } }))
  if (!statut) throw new AppError(500, 'Aucun statut de mesure configuré')
  return statut.id
}

async function findAccompagnementOrThrow(suiviId: string, personId: string, accompagnementId: string) {
  const item = await prisma.suiviPersonneAccompagnement.findFirst({
    where: { id: accompagnementId, suivi_id: suiviId, person_id: personId },
    include: accompagnementInclude,
  })
  if (!item) throw new AppError(404, 'Accompagnement non trouvé')
  return item
}

function assertNotArchived(item: { mesure: { archived: boolean; categorie: { archived: boolean; theme: { archived: boolean } } } | null }) {
  const m = item.mesure
  if (m && (m.archived || m.categorie.archived || m.categorie.theme.archived)) {
    throw new AppError(409, 'Mesure archivée : consultation uniquement')
  }
}

function assertRemovable(item: { statut: { is_default: boolean }; note: string | null }) {
  if (!item.statut.is_default || item.note?.trim()) {
    throw new AppError(409, 'Impossible de retirer une mesure dont le statut a évolué ou qui comporte une note')
  }
}

export async function updateAccompagnement(
  suiviId: string,
  personId: string,
  accompagnementId: string,
  data: UpdateAccompagnementInput,
) {
  await assertPersonneExists(suiviId, personId)
  const item = await findAccompagnementOrThrow(suiviId, personId, accompagnementId)
  assertNotArchived(item)
  return prisma.suiviPersonneAccompagnement.update({
    where: { id: accompagnementId },
    data: {
      ...(data.statut_id !== undefined && { statut_entite_id: data.statut_id }),
      ...(data.note !== undefined && { note: data.note }),
    },
    include: accompagnementInclude,
  })
}

export async function deleteAccompagnement(
  suiviId: string,
  personId: string,
  accompagnementId: string,
) {
  await assertPersonneExists(suiviId, personId)
  const item = await findAccompagnementOrThrow(suiviId, personId, accompagnementId)
  assertNotArchived(item)
  assertRemovable(item)
  await prisma.suiviPersonneAccompagnement.delete({ where: { id: accompagnementId } })
}
