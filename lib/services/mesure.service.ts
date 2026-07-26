import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateMesureInput, UpdateMesureInput } from '@/lib/schemas/mesure.schema'

export async function listMesures(filters: { categorie_id?: string } = {}) {
  return prisma.mesure.findMany({
    where: { ...(filters.categorie_id && { categorie_id: filters.categorie_id }) },
    include: { categorie: { include: { theme: true } }, _count: { select: { accompagnements: true } } },
    orderBy: [{ categorie: { label: 'asc' } }, { label: 'asc' }],
  })
}

export async function getMesureById(id: string) {
  const mesure = await prisma.mesure.findUnique({
    where: { id },
    include: { categorie: { include: { theme: true } }, _count: { select: { accompagnements: true } } },
  })
  if (!mesure) throw new AppError(404, 'Mesure non trouvée')
  return mesure
}

async function assertCategorieExists(categorie_id: string) {
  const categorie = await prisma.mesureCategorie.findUnique({ where: { id: categorie_id } })
  if (!categorie) throw new AppError(404, 'Sous-catégorie non trouvée')
}

export async function createMesure(data: CreateMesureInput) {
  await assertCategorieExists(data.categorie_id)
  return prisma.mesure.create({
    data,
    include: { categorie: { include: { theme: true } }, _count: { select: { accompagnements: true } } },
  })
}

export async function updateMesure(id: string, data: UpdateMesureInput) {
  await getMesureById(id)
  if (data.categorie_id) await assertCategorieExists(data.categorie_id)
  return prisma.mesure.update({ where: { id }, data, include: { categorie: { include: { theme: true } } } })
}

export async function deleteMesure(id: string) {
  const mesure = await getMesureById(id)
  if (mesure._count.accompagnements > 0) {
    throw new AppError(409, `Impossible de supprimer : ${mesure._count.accompagnements} accompagnement(s) sont associés à cette mesure`)
  }
  await prisma.mesure.delete({ where: { id } })
}
