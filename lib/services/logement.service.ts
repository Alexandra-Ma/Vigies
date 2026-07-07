import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateLogementInput, UpdateLogementInput } from '@/lib/schemas/logement.schema'

const withCount = {
  _count: { select: { situations: true, situations_initiales: true, situations_finales: true } },
}

export async function listLogements() {
  return prisma.logement.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getLogementById(id: string) {
  const logement = await prisma.logement.findUnique({ where: { id }, include: withCount })
  if (!logement) throw new AppError(404, 'Logement non trouvé')
  return logement
}

export async function createLogement(data: CreateLogementInput) {
  return prisma.logement.create({ data, include: withCount })
}

export async function updateLogement(id: string, data: UpdateLogementInput) {
  await getLogementById(id)
  return prisma.logement.update({ where: { id }, data, include: withCount })
}

export async function deleteLogement(id: string) {
  const logement = await getLogementById(id)
  const usages = logement._count.situations + logement._count.situations_initiales + logement._count.situations_finales
  if (usages > 0) {
    throw new AppError(409, `Impossible de supprimer : ${usages} situation(s) sont associées à ce logement`)
  }
  await prisma.logement.delete({ where: { id } })
}
