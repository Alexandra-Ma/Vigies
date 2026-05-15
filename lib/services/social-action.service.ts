import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { ActionType } from '@prisma/client'
import type { CreateSocialActionInput, UpdateSocialActionInput } from '@/lib/schemas/social-action.schema'

export async function createSocialAction(data: CreateSocialActionInput) {
  const person = await prisma.person.findUnique({ where: { id: data.person_id } })
  if (!person) throw new AppError(404, 'Personne non trouvée')

  return prisma.socialAction.create({
    data: {
      ...data,
      action_date: data.action_date ? new Date(data.action_date) : undefined,
    },
    include: { person: true },
  })
}

export async function getSocialActionById(id: string) {
  const action = await prisma.socialAction.findUnique({
    where: { id },
    include: {
      person: true,
      maraude_presence: { select: { id: true, maraude_id: true } },
      center_visit: { select: { id: true, visit_date: true } },
    },
  })
  if (!action) throw new AppError(404, 'Action sociale non trouvée')
  return action
}

export async function updateSocialAction(id: string, data: UpdateSocialActionInput) {
  await getSocialActionById(id)
  return prisma.socialAction.update({
    where: { id },
    data: {
      ...data,
      action_date: data.action_date ? new Date(data.action_date) : undefined,
    },
    include: { person: true },
  })
}

export async function deleteSocialAction(id: string) {
  await getSocialActionById(id)
  await prisma.socialAction.delete({ where: { id } })
}

export async function listSocialActions(filters: { person_id?: string; action_type?: ActionType }) {
  return prisma.socialAction.findMany({
    where: {
      ...(filters.person_id && { person_id: filters.person_id }),
      ...(filters.action_type && { action_type: filters.action_type }),
    },
    include: { person: { select: { id: true, first_name: true, last_name: true, alias: true } } },
    orderBy: { action_date: 'desc' },
  })
}
