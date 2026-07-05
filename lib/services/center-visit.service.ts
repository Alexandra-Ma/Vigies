import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateCenterVisitInput, UpdateCenterVisitInput } from '@/lib/schemas/center-visit.schema'

const PERSON_INCLUDE = { persons: { include: { person: true } } } as const

export async function createCenterVisit(data: CreateCenterVisitInput) {
  return prisma.$transaction(async (tx) => {
    const createdIds = await Promise.all(
      (data.new_persons ?? []).map(p => tx.person.create({ data: p }).then(r => r.id)),
    )
    const allPersonIds = [...(data.person_ids ?? []), ...createdIds]
    if (!allPersonIds.length) throw new AppError(400, 'Au moins une personne est requise')

    return tx.centerVisit.create({
      data: {
        visit_date:      data.visit_date ? new Date(data.visit_date) : undefined,
        request_object:  data.request_object,
        action_taken:    data.action_taken,
        items_delivered: data.items_delivered,
        staff_member:    data.staff_member,
        notes:           data.notes,
        persons: { create: allPersonIds.map(id => ({ person_id: id })) },
      },
      include: PERSON_INCLUDE,
    })
  })
}

export async function getCenterVisitById(id: number) {
  const visit = await prisma.centerVisit.findUnique({
    where: { id },
    include: PERSON_INCLUDE,
  })
  if (!visit) throw new AppError(404, 'Visite non trouvée')
  return visit
}

export async function updateCenterVisit(id: number, data: UpdateCenterVisitInput) {
  await getCenterVisitById(id)
  return prisma.centerVisit.update({
    where: { id },
    data: {
      ...data,
      visit_date: data.visit_date ? new Date(data.visit_date) : undefined,
    },
    include: PERSON_INCLUDE,
  })
}

export async function deleteCenterVisit(id: number) {
  await getCenterVisitById(id)
  await prisma.centerVisit.delete({ where: { id } })
}

export async function listCenterVisits(personId?: string) {
  return prisma.centerVisit.findMany({
    where: personId ? { persons: { some: { person_id: personId } } } : undefined,
    include: PERSON_INCLUDE,
    orderBy: { visit_date: 'desc' },
  })
}
