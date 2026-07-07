import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateTypeMaraudeInput, UpdateTypeMaraudeInput } from '@/lib/schemas/type-maraude.schema'

const withCount = { _count: { select: { suivis: true } } }

export async function listTypesMaraude() {
  return prisma.typeMaraude.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getTypeMaraudeById(id: string) {
  const typeMaraude = await prisma.typeMaraude.findUnique({ where: { id }, include: withCount })
  if (!typeMaraude) throw new AppError(404, 'Type de maraude non trouvé')
  return typeMaraude
}

export async function createTypeMaraude(data: CreateTypeMaraudeInput) {
  return prisma.typeMaraude.create({ data, include: withCount })
}

export async function updateTypeMaraude(id: string, data: UpdateTypeMaraudeInput) {
  await getTypeMaraudeById(id)
  return prisma.typeMaraude.update({ where: { id }, data, include: withCount })
}

export async function deleteTypeMaraude(id: string) {
  const typeMaraude = await getTypeMaraudeById(id)
  if (typeMaraude._count.suivis > 0) {
    throw new AppError(409, `Impossible de supprimer : ${typeMaraude._count.suivis} suivi(s) sont associés à ce type de maraude`)
  }
  await prisma.typeMaraude.delete({ where: { id } })
}
