import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { UpsertSocialProfileInput } from '@/lib/schemas/social-profile.schema'

export async function upsertSocialProfile(personId: string, data: UpsertSocialProfileInput) {
  const person = await prisma.person.findUnique({ where: { id: personId } })
  if (!person) throw new AppError(404, 'Personne non trouvée')

  return prisma.socialProfile.upsert({
    where: { person_id: personId },
    update: data,
    create: { person_id: personId, ...data },
  })
}

export async function getSocialProfile(personId: string) {
  const profile = await prisma.socialProfile.findUnique({ where: { person_id: personId } })
  if (!profile) throw new AppError(404, 'Profil social non trouvé')
  return profile
}

export async function deleteSocialProfile(personId: string) {
  await getSocialProfile(personId)
  await prisma.socialProfile.delete({ where: { person_id: personId } })
}
