import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateRencontreInput, UpdateRencontreInput, AddRencontrePersonnesInput } from '@/lib/schemas/rencontre.schema'

const rencontreInclude = {
  personnes: { include: { person: true } },
  maraude: { include: { zone: true } },
  zone: true,
  prestations: { include: { categorie: true } },
} as const

export async function createRencontre(data: CreateRencontreInput) {
  const maraude = await prisma.maraude.findUnique({ where: { id: data.maraude_id } })
  if (!maraude) throw new AppError(404, 'Maraude non trouvée')

  return prisma.$transaction(async (tx) => {
    const newPersonIds = await Promise.all(
      (data.new_persons ?? []).map((p) => tx.person.create({ data: p }).then((r) => r.id)),
    )
    const allPersonIds = [...data.person_ids, ...newPersonIds]

    return tx.rencontre.create({
      data: {
        maraude_id: data.maraude_id,
        zone_id: data.zone_id,
        observations: data.observations,
        prestations: { connect: (data.prestation_ids ?? []).map((id) => ({ id })) },
        personnes: { create: allPersonIds.map((id) => ({ person_id: id })) },
      },
      include: rencontreInclude,
    })
  })
}

export async function getRencontreById(id: string) {
  const rencontre = await prisma.rencontre.findUnique({
    where: { id },
    include: rencontreInclude,
  })
  if (!rencontre) throw new AppError(404, 'Rencontre non trouvée')
  return rencontre
}

export async function updateRencontre(id: string, data: UpdateRencontreInput) {
  await getRencontreById(id)
  const { prestation_ids, ...rest } = data
  return prisma.rencontre.update({
    where: { id },
    data: {
      ...rest,
      ...(prestation_ids !== undefined && { prestations: { set: prestation_ids.map((id) => ({ id })) } }),
    },
    include: rencontreInclude,
  })
}

export async function deleteRencontre(id: string) {
  await getRencontreById(id)
  await prisma.rencontre.delete({ where: { id } })
}

export async function addPersonnesToRencontre(id: string, data: AddRencontrePersonnesInput) {
  await getRencontreById(id)

  return prisma.$transaction(async (tx) => {
    const newPersonIds = await Promise.all(
      (data.new_persons ?? []).map((p) => tx.person.create({ data: p }).then((r) => r.id)),
    )
    const allPersonIds = [...data.person_ids, ...newPersonIds]

    await tx.rencontrePersonne.createMany({
      data: allPersonIds.map((person_id) => ({ rencontre_id: id, person_id })),
      skipDuplicates: true,
    })

    return tx.rencontre.findUniqueOrThrow({ where: { id }, include: rencontreInclude })
  })
}

export async function getStatsByMonth(year?: number) {
  const { getConsolidatedStats } = await import('./stats.service')
  const { by_month } = await getConsolidatedStats(year)
  return by_month
}
