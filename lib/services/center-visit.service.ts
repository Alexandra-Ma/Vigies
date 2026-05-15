import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateCenterVisitInput, UpdateCenterVisitInput } from '@/lib/schemas/center-visit.schema'

export async function createCenterVisit(data: CreateCenterVisitInput) {
  return prisma.$transaction(async (tx) => {
    let personId = data.person_id

    if (!personId && data.new_person) {
      const created = await tx.person.create({ data: data.new_person })
      personId = created.id
    }

    if (!personId) throw new AppError(400, 'person_id ou new_person est requis')

    return tx.centerVisit.create({
      data: {
        person_id: personId,
        visit_date: data.visit_date ? new Date(data.visit_date) : undefined,
        request_object: data.request_object,
        action_taken: data.action_taken,
        items_delivered: data.items_delivered,
        staff_member: data.staff_member,
        notes: data.notes,
      },
      include: { person: true },
    })
  })
}

export async function getCenterVisitById(id: number) {
  const visit = await prisma.centerVisit.findUnique({
    where: { id },
    include: { person: { include: { social_profile: true } } },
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
    include: { person: true },
  })
}

export async function deleteCenterVisit(id: number) {
  await getCenterVisitById(id)
  await prisma.centerVisit.delete({ where: { id } })
}

export async function listCenterVisits(personId?: string) {
  return prisma.centerVisit.findMany({
    where: personId ? { person_id: personId } : undefined,
    include: { person: true },
    orderBy: { visit_date: 'desc' },
  })
}
