import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreatePrestationCategorieInput, UpdatePrestationCategorieInput } from '@/lib/schemas/prestation.schema'

export async function listPrestationCategories() {
  return prisma.prestationCategorie.findMany({
    include: { _count: { select: { prestations: true } } },
    orderBy: { label: 'asc' },
  })
}

export async function getPrestationCategorieById(id: string) {
  const categorie = await prisma.prestationCategorie.findUnique({
    where: { id },
    include: { _count: { select: { prestations: true } } },
  })
  if (!categorie) throw new AppError(404, 'Catégorie non trouvée')
  return categorie
}

export async function createPrestationCategorie(data: CreatePrestationCategorieInput) {
  return prisma.prestationCategorie.create({ data })
}

export async function updatePrestationCategorie(id: string, data: UpdatePrestationCategorieInput) {
  await getPrestationCategorieById(id)
  return prisma.prestationCategorie.update({ where: { id }, data })
}

export async function deletePrestationCategorie(id: string) {
  const categorie = await getPrestationCategorieById(id)
  if (categorie._count.prestations > 0) {
    throw new AppError(409, `Impossible de supprimer : ${categorie._count.prestations} prestation(s) sont associées à cette catégorie`)
  }
  await prisma.prestationCategorie.delete({ where: { id } })
}
