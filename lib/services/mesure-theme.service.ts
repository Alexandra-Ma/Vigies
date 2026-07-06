import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateMesureThemeInput, UpdateMesureThemeInput } from '@/lib/schemas/mesure.schema'

export async function listMesureThemes() {
  return prisma.mesureTheme.findMany({
    include: { _count: { select: { categories: true } } },
    orderBy: { label: 'asc' },
  })
}

export async function getMesureThemeById(id: string) {
  const theme = await prisma.mesureTheme.findUnique({
    where: { id },
    include: { _count: { select: { categories: true } } },
  })
  if (!theme) throw new AppError(404, 'Catégorie non trouvée')
  return theme
}

export async function createMesureTheme(data: CreateMesureThemeInput) {
  return prisma.mesureTheme.create({
    data: { ...data, categories: { create: [{ label: 'Général' }] } },
    include: { categories: true, _count: { select: { categories: true } } },
  })
}

export async function updateMesureTheme(id: string, data: UpdateMesureThemeInput) {
  await getMesureThemeById(id)
  return prisma.mesureTheme.update({ where: { id }, data })
}

export async function deleteMesureTheme(id: string) {
  const theme = await getMesureThemeById(id)
  if (theme._count.categories > 0) {
    throw new AppError(409, `Impossible de supprimer : ${theme._count.categories} sous-catégorie(s) sont associées à cette catégorie`)
  }
  await prisma.mesureTheme.delete({ where: { id } })
}
