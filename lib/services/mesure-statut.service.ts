import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateMesureStatutInput, UpdateMesureStatutInput } from '@/lib/schemas/mesure-statut.schema'

const withCount = {
  _count: { select: { accompagnements: true } },
}

export async function listMesureStatuts() {
  return prisma.mesureStatut.findMany({
    include: withCount,
    orderBy: { sort_order: 'asc' },
  })
}

export async function getMesureStatutById(id: string) {
  const statut = await prisma.mesureStatut.findUnique({ where: { id }, include: withCount })
  if (!statut) throw new AppError(404, 'Statut de mesure non trouvé')
  return statut
}

// Un seul statut par défaut : désélectionne les autres si celui-ci le devient.
async function clearOtherDefaults(exceptId?: string) {
  await prisma.mesureStatut.updateMany({
    where: exceptId ? { id: { not: exceptId } } : {},
    data: { is_default: false },
  })
}

export async function createMesureStatut(data: CreateMesureStatutInput) {
  const statut = await prisma.mesureStatut.create({ data, include: withCount })
  if (statut.is_default) await clearOtherDefaults(statut.id)
  return statut
}

export async function updateMesureStatut(id: string, data: UpdateMesureStatutInput) {
  await getMesureStatutById(id)
  const statut = await prisma.mesureStatut.update({ where: { id }, data, include: withCount })
  if (data.is_default) await clearOtherDefaults(statut.id)
  return statut
}

export async function deleteMesureStatut(id: string) {
  const statut = await getMesureStatutById(id)
  if (statut._count.accompagnements > 0) {
    throw new AppError(409, `Impossible de supprimer : ${statut._count.accompagnements} accompagnement(s) utilisent ce statut`)
  }
  await prisma.mesureStatut.delete({ where: { id } })
}
