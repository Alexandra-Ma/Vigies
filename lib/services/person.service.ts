import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreatePersonInput, UpdatePersonInput } from '@/lib/schemas/person.schema'

export async function createPerson(data: CreatePersonInput) {
  return prisma.person.create({ data, include: { social_profile: true } })
}

export async function getPersonById(id: string) {
  const person = await prisma.person.findUnique({
    where: { id },
    include: { social_profile: true },
  })
  if (!person) throw new AppError(404, 'Personne non trouvée')
  return person
}

export async function updatePerson(id: string, data: UpdatePersonInput) {
  await getPersonById(id)
  return prisma.person.update({ where: { id }, data, include: { social_profile: true } })
}

export async function deletePerson(id: string) {
  await getPersonById(id)
  await prisma.person.delete({ where: { id } })
}

export async function searchPersons(query: string) {
  const term = query.trim()
  return prisma.person.findMany({
    where: {
      OR: [
        { first_name: { contains: term, mode: 'insensitive' } },
        { last_name: { contains: term, mode: 'insensitive' } },
        { alias: { contains: term, mode: 'insensitive' } },
      ],
    },
    include: { social_profile: true },
    orderBy: { created_at: 'desc' },
    take: 50,
  })
}

export async function listPersons() {
  return prisma.person.findMany({
    include: { social_profile: true },
    orderBy: { created_at: 'desc' },
  })
}
