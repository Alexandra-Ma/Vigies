import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { getCurrentUser } from '@/lib/auth/dal'
import type { CreateCenterVisitInput, UpdateCenterVisitInput } from '@/lib/schemas/center-visit.schema'

const PERSON_INCLUDE = {
  persons: { include: { person: true } },
  prestations: { include: { categorie: true } },
  utilisateur: { select: { id: true, prenom: true, nom: true } },
} as const

export async function createCenterVisit(data: CreateCenterVisitInput) {
  const session = await getCurrentUser().catch(() => null)
  return prisma.$transaction(async (tx) => {
    const createdIds = await Promise.all(
      (data.new_persons ?? []).map(p => tx.person.create({ data: p }).then(r => r.id)),
    )
    const allPersonIds = [...(data.person_ids ?? []), ...createdIds]
    if (!allPersonIds.length) throw new AppError(400, 'Au moins une personne est requise')

    return tx.centerVisit.create({
      data: {
        visit_date:     data.visit_date ? new Date(data.visit_date) : undefined,
        utilisateur_id: session?.user.id ?? null,
        notes:          data.notes,
        prestations:    { connect: (data.prestation_ids ?? []).map(id => ({ id })) },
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
  const { prestation_ids, visit_date, ...rest } = data
  return prisma.centerVisit.update({
    where: { id },
    data: {
      ...rest,
      ...(visit_date ? { visit_date: new Date(visit_date) } : {}),
      ...(prestation_ids !== undefined && { prestations: { set: prestation_ids.map(id => ({ id })) } }),
    },
    include: PERSON_INCLUDE,
  })
}

export async function deleteCenterVisit(id: number) {
  await getCenterVisitById(id)
  await prisma.centerVisit.delete({ where: { id } })
}

export async function listCenterVisits(opts?: { personId?: string; from?: Date }) {
  return prisma.centerVisit.findMany({
    where: {
      ...(opts?.personId ? { persons: { some: { person_id: opts.personId } } } : {}),
      ...(opts?.from ? { visit_date: { gte: opts.from } } : {}),
    },
    include: PERSON_INCLUDE,
    orderBy: { visit_date: 'desc' },
  })
}
