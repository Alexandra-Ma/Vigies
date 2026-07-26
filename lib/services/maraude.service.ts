import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { findActiveSuivisForPersons } from '@/lib/services/suivi-maraude.service'
import type { CreateMaraudeInput, UpdateMaraudeInput } from '@/lib/schemas/maraude.schema'

export async function createMaraude(data: CreateMaraudeInput) {
  return prisma.maraude.create({
    data: {
      ...data,
      date: new Date(data.date),
      start_time: data.start_time ? new Date(data.start_time) : undefined,
      end_time: data.end_time ? new Date(data.end_time) : undefined,
    },
  })
}

export async function getMaraudeById(id: string) {
  const maraude = await prisma.maraude.findUnique({
    where: { id },
    include: {
      zone: true,
      rencontres: {
        include: { personnes: { include: { person: true } }, zone: true, prestations: { select: { id: true, label: true } } },
        orderBy: { created_at: 'asc' },
      },
      suivis: {
        include: { personnes: { include: { person: true } } },
      },
    },
  })
  if (!maraude) throw new AppError(404, 'Maraude non trouvée')

  // Détection proactive : pour chaque personne rencontrée, son suivi actif éventuel
  // (y compris ouvert dans une autre maraude), afin d'éviter deux suivis simultanés.
  const personIds = [...new Set(
    maraude.rencontres.flatMap((r) => r.personnes.map((p) => p.person_id)),
  )]
  const active = await findActiveSuivisForPersons(personIds)
  const active_suivis_by_person: Record<string, { suivi_id: string; maraude_id: string | null }> = {}
  for (const [personId, ref] of active) {
    active_suivis_by_person[personId] = { suivi_id: ref.suivi_id, maraude_id: ref.maraude_id }
  }

  return { ...maraude, active_suivis_by_person }
}

export async function updateMaraude(id: string, data: UpdateMaraudeInput) {
  await getMaraudeById(id)
  return prisma.maraude.update({
    where: { id },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      start_time: data.start_time ? new Date(data.start_time) : undefined,
      // null = reprise (efface end_time) · undefined = inchangé
      end_time: data.end_time == null ? data.end_time : new Date(data.end_time),
    },
  })
}

export async function deleteMaraude(id: string) {
  await getMaraudeById(id)
  await prisma.maraude.delete({ where: { id } })
}

export async function listMaraudes(opts?: { take?: number }) {
  return prisma.maraude.findMany({
    include: { zone: true, _count: { select: { rencontres: true, suivis: true } } },
    orderBy: { date: 'desc' },
    ...(opts?.take ? { take: opts.take } : {}),
  })
}
