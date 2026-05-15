import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { HousingResult } from '@prisma/client'
import type {
  CreateSocialFollowUpInput,
  UpdateSocialFollowUpInput,
  UpsertSanteInput,
  UpsertLogementInput,
  UpsertBudgetInput,
  UpsertEnfanceInput,
} from '@/lib/schemas/social-follow-up.schema'

const FULL_INCLUDE = {
  sante: true,
  logement: true,
  budget: true,
  enfance: true,
  person: { select: { id: true, first_name: true, last_name: true, alias: true } },
} as const

export async function createFollowUp(personId: string, data: CreateSocialFollowUpInput) {
  const person = await prisma.person.findUnique({ where: { id: personId } })
  if (!person) throw new AppError(404, 'Personne non trouvée')

  const existing = await prisma.socialFollowUp.findUnique({ where: { person_id: personId } })
  if (existing) throw new AppError(409, 'Un suivi social existe déjà pour cette personne')

  return prisma.socialFollowUp.create({
    data: {
      person_id: personId,
      ...data,
      opened_at: data.opened_at ? new Date(data.opened_at) : undefined,
    },
    include: FULL_INCLUDE,
  })
}

export async function getFollowUp(personId: string) {
  const followUp = await prisma.socialFollowUp.findUnique({
    where: { person_id: personId },
    include: FULL_INCLUDE,
  })
  if (!followUp) throw new AppError(404, 'Suivi social non trouvé pour cette personne')
  return followUp
}

export async function updateFollowUp(personId: string, data: UpdateSocialFollowUpInput) {
  await getFollowUp(personId)
  return prisma.socialFollowUp.update({
    where: { person_id: personId },
    data: {
      ...data,
      opened_at: data.opened_at ? new Date(data.opened_at) : undefined,
      closed_at: data.closed_at ? new Date(data.closed_at) : undefined,
    },
    include: FULL_INCLUDE,
  })
}

export async function closeFollowUp(personId: string, finalOutcome: HousingResult) {
  await getFollowUp(personId)
  return prisma.socialFollowUp.update({
    where: { person_id: personId },
    data: { final_housing_situation: finalOutcome, closed_at: new Date() },
    include: FULL_INCLUDE,
  })
}

async function getFollowUpId(personId: string): Promise<string> {
  const followUp = await getFollowUp(personId)
  return followUp.id
}

export async function upsertSante(personId: string, data: UpsertSanteInput) {
  const followUpId = await getFollowUpId(personId)
  return prisma.socialFollowUpSante.upsert({
    where: { follow_up_id: followUpId },
    create: { follow_up_id: followUpId, ...data },
    update: data,
  })
}

export async function upsertLogement(personId: string, data: UpsertLogementInput) {
  const followUpId = await getFollowUpId(personId)
  return prisma.socialFollowUpLogement.upsert({
    where: { follow_up_id: followUpId },
    create: { follow_up_id: followUpId, ...data },
    update: data,
  })
}

export async function upsertBudget(personId: string, data: UpsertBudgetInput) {
  const followUpId = await getFollowUpId(personId)
  return prisma.socialFollowUpBudget.upsert({
    where: { follow_up_id: followUpId },
    create: { follow_up_id: followUpId, ...data },
    update: data,
  })
}

export async function upsertEnfance(personId: string, data: UpsertEnfanceInput) {
  const followUpId = await getFollowUpId(personId)
  return prisma.socialFollowUpEnfance.upsert({
    where: { follow_up_id: followUpId },
    create: { follow_up_id: followUpId, ...data },
    update: data,
  })
}
