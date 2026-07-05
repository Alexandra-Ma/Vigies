import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateMesureCategorieInput, UpdateMesureCategorieInput } from '@/lib/schemas/mesure.schema'

export async function listMesureCategories(filters: { theme_id?: string } = {}) {
  return prisma.mesureCategorie.findMany({
    where: { ...(filters.theme_id && { theme_id: filters.theme_id }) },
    include: { theme: true, _count: { select: { mesures: true } } },
    orderBy: [{ theme: { label: 'asc' } }, { label: 'asc' }],
  })
}

export async function getMesureCategorieById(id: string) {
  const categorie = await prisma.mesureCategorie.findUnique({
    where: { id },
    include: { theme: true, _count: { select: { mesures: true } } },
  })
  if (!categorie) throw new AppError(404, 'Sous-catégorie non trouvée')
  return categorie
}

async function assertThemeExists(theme_id: string) {
  const theme = await prisma.mesureTheme.findUnique({ where: { id: theme_id } })
  if (!theme) throw new AppError(404, 'Catégorie non trouvée')
}

export async function createMesureCategorie(data: CreateMesureCategorieInput) {
  await assertThemeExists(data.theme_id)
  return prisma.mesureCategorie.create({ data, include: { theme: true } })
}

export async function updateMesureCategorie(id: string, data: UpdateMesureCategorieInput) {
  await getMesureCategorieById(id)
  if (data.theme_id) await assertThemeExists(data.theme_id)
  return prisma.mesureCategorie.update({ where: { id }, data, include: { theme: true } })
}

export async function deleteMesureCategorie(id: string) {
  const categorie = await getMesureCategorieById(id)
  if (categorie._count.mesures > 0) {
    throw new AppError(409, `Impossible de supprimer : ${categorie._count.mesures} mesure(s) sont associées à cette sous-catégorie`)
  }
  await prisma.mesureCategorie.delete({ where: { id } })
}
