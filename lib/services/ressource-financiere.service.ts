import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateRessourceFinanciereInput, UpdateRessourceFinanciereInput } from '@/lib/schemas/ressource-financiere.schema'

const withCount = {
  _count: { select: { situations: true, situations_finales: true, suivi_personnes: true } },
}

export async function listRessourcesFinancieres() {
  return prisma.ressourceFinanciere.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getRessourceFinanciereById(id: string) {
  const ressource = await prisma.ressourceFinanciere.findUnique({ where: { id }, include: withCount })
  if (!ressource) throw new AppError(404, 'Ressource financière non trouvée')
  return ressource
}

export async function createRessourceFinanciere(data: CreateRessourceFinanciereInput) {
  return prisma.ressourceFinanciere.create({ data, include: withCount })
}

export async function updateRessourceFinanciere(id: string, data: UpdateRessourceFinanciereInput) {
  await getRessourceFinanciereById(id)
  return prisma.ressourceFinanciere.update({ where: { id }, data, include: withCount })
}

export async function deleteRessourceFinanciere(id: string) {
  const ressource = await getRessourceFinanciereById(id)
  const usages = ressource._count.situations + ressource._count.situations_finales + ressource._count.suivi_personnes
  if (usages > 0) {
    throw new AppError(409, `Impossible de supprimer : ${usages} situation(s) sont associées à cette ressource`)
  }
  await prisma.ressourceFinanciere.delete({ where: { id } })
}
