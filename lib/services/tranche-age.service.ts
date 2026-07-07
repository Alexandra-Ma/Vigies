import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateTrancheAgeInput, UpdateTrancheAgeInput } from '@/lib/schemas/tranche-age.schema'

const withCount = { _count: { select: { persons: true, suivi_personnes: true } } }

export async function listTranchesAge() {
  return prisma.trancheAge.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getTrancheAgeById(id: string) {
  const trancheAge = await prisma.trancheAge.findUnique({ where: { id }, include: withCount })
  if (!trancheAge) throw new AppError(404, "Tranche d'âge non trouvée")
  return trancheAge
}

export async function createTrancheAge(data: CreateTrancheAgeInput) {
  return prisma.trancheAge.create({ data, include: withCount })
}

export async function updateTrancheAge(id: string, data: UpdateTrancheAgeInput) {
  await getTrancheAgeById(id)
  return prisma.trancheAge.update({ where: { id }, data, include: withCount })
}

export async function deleteTrancheAge(id: string) {
  const trancheAge = await getTrancheAgeById(id)
  const usages = trancheAge._count.persons + trancheAge._count.suivi_personnes
  if (usages > 0) {
    throw new AppError(409, `Impossible de supprimer : ${usages} personne(s) sont associée(s) à cette tranche d'âge`)
  }
  await prisma.trancheAge.delete({ where: { id } })
}
