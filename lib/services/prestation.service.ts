import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { Prestation, PrestationCategorie, PrestationContexte } from '@prisma/client'
import type { CreatePrestationInput, UpdatePrestationInput, PrestationContext } from '@/lib/schemas/prestation.schema'

const CTX_TO_ENUM: Record<PrestationContext, PrestationContexte> = { maraude: 'MARAUDE', centre: 'CENTRE' }
const ENUM_TO_CTX: Record<PrestationContexte, PrestationContext> = { MARAUDE: 'maraude', CENTRE: 'centre' }

type PrestationWithCategorie = Prestation & { categorie: PrestationCategorie }

function toApiShape(p: PrestationWithCategorie) {
  return { ...p, contexts: p.contexts.map(c => ENUM_TO_CTX[c]) }
}

export async function listPrestations(filters: { context?: PrestationContext; categorie_id?: string; active?: boolean }) {
  const prestations = await prisma.prestation.findMany({
    where: {
      ...(filters.context && { contexts: { has: CTX_TO_ENUM[filters.context] } }),
      ...(filters.categorie_id && { categorie_id: filters.categorie_id }),
      ...(filters.active !== undefined && { active: filters.active }),
    },
    include: { categorie: true },
    orderBy: [{ categorie: { label: 'asc' } }, { label: 'asc' }],
  })
  return prestations.map(toApiShape)
}

export async function getPrestationById(id: string) {
  const prestation = await prisma.prestation.findUnique({ where: { id }, include: { categorie: true } })
  if (!prestation) throw new AppError(404, 'Prestation non trouvée')
  return toApiShape(prestation)
}

async function assertCategorieExists(categorie_id: string) {
  const categorie = await prisma.prestationCategorie.findUnique({ where: { id: categorie_id } })
  if (!categorie) throw new AppError(404, 'Catégorie non trouvée')
}

export async function createPrestation(data: CreatePrestationInput) {
  await assertCategorieExists(data.categorie_id)
  const prestation = await prisma.prestation.create({
    data: { ...data, contexts: data.contexts.map(c => CTX_TO_ENUM[c]) },
    include: { categorie: true },
  })
  return toApiShape(prestation)
}

export async function updatePrestation(id: string, data: UpdatePrestationInput) {
  await getPrestationById(id)
  if (data.categorie_id) await assertCategorieExists(data.categorie_id)
  const prestation = await prisma.prestation.update({
    where: { id },
    data: { ...data, contexts: data.contexts?.map(c => CTX_TO_ENUM[c]) },
    include: { categorie: true },
  })
  return toApiShape(prestation)
}

export async function deletePrestation(id: string) {
  await getPrestationById(id)
  await prisma.prestation.delete({ where: { id } })
}

export async function getUsageCounts(): Promise<Record<string, number>> {
  const rows = await prisma.prestation.findMany({
    select: { id: true, _count: { select: { rencontres: true, center_visits: true } } },
  })
  return Object.fromEntries(rows.map(r => [r.id, r._count.rencontres + r._count.center_visits]))
}

/** Liste + compteur d'usage — même shape que la route GET /api/prestations?withUsage=true. */
export async function listPrestationsWithUsage() {
  const [prestations, usage] = await Promise.all([listPrestations({}), getUsageCounts()])
  return prestations.map(p => ({ ...p, uses: usage[p.id] ?? 0 }))
}
