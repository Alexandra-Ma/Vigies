import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateMaraudePresenceInput, UpdateMaraudePresenceInput } from '@/lib/schemas/maraude-presence.schema'
import { getConsolidatedStats } from './stats.service'

export async function createMaraudePresence(data: CreateMaraudePresenceInput) {
  const maraude = await prisma.maraude.findUnique({ where: { id: data.maraude_id } })
  if (!maraude) throw new AppError(404, 'Maraude non trouvée')

  return prisma.$transaction(async (tx) => {
    let personId = data.person_id

    if (!personId && data.new_person) {
      const created = await tx.person.create({ data: data.new_person })
      personId = created.id
    }

    if (!personId) throw new AppError(400, 'person_id ou new_person est requis')

    const existing = await tx.maraudePresence.findUnique({
      where: { maraude_id_person_id: { maraude_id: data.maraude_id, person_id: personId } },
    })
    if (existing) throw new AppError(409, 'Cette personne est déjà enregistrée pour cette maraude')

    return tx.maraudePresence.create({
      data: {
        maraude_id: data.maraude_id,
        person_id: personId,
        location_specific: data.location_specific,
        needs_identified: data.needs_identified,
        services_provided: data.services_provided,
        referrals: data.referrals,
        observations: data.observations,
      },
      include: { person: true, maraude: true },
    })
  })
}

export async function getPresenceById(id: string) {
  const presence = await prisma.maraudePresence.findUnique({
    where: { id },
    include: { person: { include: { social_profile: true } }, maraude: true },
  })
  if (!presence) throw new AppError(404, 'Présence non trouvée')
  return presence
}

export async function updatePresence(id: string, data: UpdateMaraudePresenceInput) {
  await getPresenceById(id)
  return prisma.maraudePresence.update({
    where: { id },
    data,
    include: { person: true, maraude: true },
  })
}

export async function deletePresence(id: string) {
  await getPresenceById(id)
  await prisma.maraudePresence.delete({ where: { id } })
}

export async function getStatsByMonth(year?: number) {
  const { by_month } = await getConsolidatedStats(year)
  return by_month
}
