import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateZoneInput, UpdateZoneInput, FindOrCreateZoneInput } from '@/lib/schemas/zone.schema'

const withCount = {
  _count: { select: { situations_initiales: true, maraudes: true, rencontres: true } },
}

function normalize(label: string): string {
  return label
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

export async function listZones() {
  return prisma.zone.findMany({
    include: withCount,
    orderBy: { label: 'asc' },
  })
}

export async function getZoneById(id: string) {
  const zone = await prisma.zone.findUnique({ where: { id }, include: withCount })
  if (!zone) throw new AppError(404, 'Zone non trouvée')
  return zone
}

export async function createZone(data: CreateZoneInput) {
  return prisma.zone.create({ data, include: withCount })
}

export async function updateZone(id: string, data: UpdateZoneInput) {
  await getZoneById(id)
  return prisma.zone.update({ where: { id }, data, include: withCount })
}

export async function deleteZone(id: string) {
  const zone = await getZoneById(id)
  const usages = zone._count.situations_initiales + zone._count.maraudes + zone._count.rencontres
  if (usages > 0) {
    throw new AppError(409, `Impossible de supprimer : ${usages} élément(s) sont associés à cette zone`)
  }
  await prisma.zone.delete({ where: { id } })
}

// Cherche une zone existante par libellé normalisé (casse, accents, espaces) ; en
// crée une nouvelle sinon. Réactive une zone archivée si l'utilisateur la resaisit.
export async function findOrCreateZone(data: FindOrCreateZoneInput) {
  const target = normalize(data.label)
  const all = await prisma.zone.findMany()
  const match = all.find((z) => normalize(z.label) === target)

  if (match) {
    if (match.archived) {
      return prisma.zone.update({ where: { id: match.id }, data: { archived: false } })
    }
    return match
  }

  return prisma.zone.create({ data: { label: data.label.trim() } })
}
