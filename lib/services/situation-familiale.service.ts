import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateSituationFamilialeInput, UpdateSituationFamilialeInput } from '@/lib/schemas/situation-familiale.schema'

const withCount = { _count: { select: { situations_initiales: true } } }

export async function listSituationsFamiliales() {
  return prisma.situationFamiliale.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getSituationFamilialeById(id: string) {
  const situationFamiliale = await prisma.situationFamiliale.findUnique({ where: { id }, include: withCount })
  if (!situationFamiliale) throw new AppError(404, 'Situation familiale non trouvée')
  return situationFamiliale
}

export async function createSituationFamiliale(data: CreateSituationFamilialeInput) {
  return prisma.situationFamiliale.create({ data, include: withCount })
}

export async function updateSituationFamiliale(id: string, data: UpdateSituationFamilialeInput) {
  await getSituationFamilialeById(id)
  return prisma.situationFamiliale.update({ where: { id }, data, include: withCount })
}

export async function deleteSituationFamiliale(id: string) {
  const situationFamiliale = await getSituationFamilialeById(id)
  if (situationFamiliale._count.situations_initiales > 0) {
    throw new AppError(409, `Impossible de supprimer : ${situationFamiliale._count.situations_initiales} suivi(s) sont associés à cette situation familiale`)
  }
  await prisma.situationFamiliale.delete({ where: { id } })
}
