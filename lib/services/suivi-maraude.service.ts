import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type {
  CreateSuiviMaraudeInput,
  UpdateSuiviMaraudeInput,
  UpdatePersonneSituationInitialeInput,
  UpdatePersonneSituationFinaleInput,
  UpdateSuiviPersonneInput,
  CreateAccompagnementInput,
  UpdateAccompagnementInput,
} from '@/lib/schemas/suivi-maraude.schema'

const suiviInclude = {
  personnes: {
    include: {
      person: true,
      tranche_age: true,
      ressources: { include: { ressource: true } },
      situation_initiale: { include: { logements: true, situation_familiale: true, zones_stationnement: true } },
      situation_finale: { include: { ressources: true, situation_finale_logement: true } },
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

  return prisma.suiviMaraude.create({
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
          ressources: {
            create: (p.ressource_ids ?? []).map((ressource_id) => ({ ressource_id })),
          },
        })),
      },
    },
    include: suiviInclude,
  })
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

// ── Situation initiale par personne ──────────────────────

export async function upsertPersonneSituationInitiale(
  suiviId: string,
  personId: string,
  data: UpdatePersonneSituationInitialeInput,
) {
  await assertPersonneExists(suiviId, personId)

  const logementConnect = (data.logement_ids ?? []).map((id) => ({ id }))
  const zoneConnect = (data.zones_stationnement ?? []).map((id) => ({ id }))

  return prisma.suiviPersonneSituationInitiale.upsert({
    where: { suivi_id_person_id: { suivi_id: suiviId, person_id: personId } },
    create: {
      suivi_id: suiviId,
      person_id: personId,
      situation_familiale_id: data.situation_familiale_id ?? null,
      notes: data.notes ?? null,
      logements: { connect: logementConnect },
      zones_stationnement: { connect: zoneConnect },
    },
    update: {
      ...(data.situation_familiale_id !== undefined && {
        situation_familiale_id: data.situation_familiale_id,
      }),
      ...(data.notes !== undefined && { notes: data.notes }),
      ...(data.logement_ids !== undefined && {
        logements: { set: logementConnect },
      }),
      ...(data.zones_stationnement !== undefined && {
        zones_stationnement: { set: zoneConnect },
      }),
    },
    include: { logements: true, situation_familiale: true, zones_stationnement: true },
  })
}

// ── Situation finale par personne ─────────────────────────

export async function upsertPersonneSituationFinale(
  suiviId: string,
  personId: string,
  data: UpdatePersonneSituationFinaleInput,
) {
  await assertPersonneExists(suiviId, personId)

  const ressourceConnect = (data.ressource_ids ?? []).map((id) => ({ id }))

  return prisma.suiviPersonneSituationFinale.upsert({
    where: { suivi_id_person_id: { suivi_id: suiviId, person_id: personId } },
    create: {
      suivi_id: suiviId,
      person_id: personId,
      sante_acces_droits: data.sante_acces_droits ?? [],
      sante_acces_soins: data.sante_acces_soins ?? [],
      sante_prevention: data.sante_prevention ?? [],
      mesure_enfance_placement: data.mesure_enfance_placement ?? false,
      mesure_enfance_educative: data.mesure_enfance_educative ?? false,
      logement_asll_projet: data.logement_asll_projet ?? [],
      logement_asll_acces: data.logement_asll_acces ?? [],
      logement_asll_maintien: data.logement_asll_maintien ?? [],
      mediation_tiers: data.mediation_tiers ?? [],
      mediation_finalite: data.mediation_finalite ?? [],
      budget_mesures: data.budget_mesures ?? [],
      insertion_orientation: data.insertion_orientation ?? [],
      insertion_aides: data.insertion_aides ?? [],
      situation_finale_logement_id: data.situation_finale_logement_id ?? null,
      notes: data.notes ?? null,
      ressources: { connect: ressourceConnect },
    },
    update: {
      ...(data.sante_acces_droits !== undefined && { sante_acces_droits: data.sante_acces_droits }),
      ...(data.sante_acces_soins !== undefined && { sante_acces_soins: data.sante_acces_soins }),
      ...(data.sante_prevention !== undefined && { sante_prevention: data.sante_prevention }),
      ...(data.mesure_enfance_placement !== undefined && { mesure_enfance_placement: data.mesure_enfance_placement }),
      ...(data.mesure_enfance_educative !== undefined && { mesure_enfance_educative: data.mesure_enfance_educative }),
      ...(data.logement_asll_projet !== undefined && { logement_asll_projet: data.logement_asll_projet }),
      ...(data.logement_asll_acces !== undefined && { logement_asll_acces: data.logement_asll_acces }),
      ...(data.logement_asll_maintien !== undefined && { logement_asll_maintien: data.logement_asll_maintien }),
      ...(data.mediation_tiers !== undefined && { mediation_tiers: data.mediation_tiers }),
      ...(data.mediation_finalite !== undefined && { mediation_finalite: data.mediation_finalite }),
      ...(data.budget_mesures !== undefined && { budget_mesures: data.budget_mesures }),
      ...(data.insertion_orientation !== undefined && { insertion_orientation: data.insertion_orientation }),
      ...(data.insertion_aides !== undefined && { insertion_aides: data.insertion_aides }),
      ...(data.situation_finale_logement_id !== undefined && { situation_finale_logement_id: data.situation_finale_logement_id }),
      ...(data.notes !== undefined && { notes: data.notes }),
      ...(data.ressource_ids !== undefined && {
        ressources: { set: ressourceConnect },
      }),
    },
    include: { ressources: true, situation_finale_logement: true },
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
      ...(data.ressource_ids !== undefined && {
        ressources: {
          deleteMany: {},
          create: data.ressource_ids.map((ressource_id) => ({ ressource_id })),
        },
      }),
    },
    include: { person: true, tranche_age: true, ressources: { include: { ressource: true } } },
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
  mesure_ref: { include: { categorie: { include: { theme: true } } } },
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
  return prisma.suiviPersonneAccompagnement.create({
    data: {
      suivi_id: suiviId,
      person_id: personId,
      mesure_id: data.mesure_id,
      statut: data.statut ?? 'ENGAGEE',
      note: data.note ?? null,
    },
    include: accompagnementInclude,
  })
}

async function findAccompagnementOrThrow(suiviId: string, personId: string, accompagnementId: string) {
  const item = await prisma.suiviPersonneAccompagnement.findFirst({
    where: { id: accompagnementId, suivi_id: suiviId, person_id: personId },
    include: accompagnementInclude,
  })
  if (!item) throw new AppError(404, 'Accompagnement non trouvé')
  return item
}

function assertNotArchived(item: { mesure_ref: { archived: boolean; categorie: { archived: boolean; theme: { archived: boolean } } } | null }) {
  const m = item.mesure_ref
  if (m && (m.archived || m.categorie.archived || m.categorie.theme.archived)) {
    throw new AppError(409, 'Mesure archivée : consultation uniquement')
  }
}

function assertRemovable(item: { statut: string; note: string | null }) {
  if (item.statut !== 'ENGAGEE' || item.note?.trim()) {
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
      ...(data.statut !== undefined && { statut: data.statut }),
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
