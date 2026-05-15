import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreatePersonInput, UpdatePersonInput } from '@/lib/schemas/person.schema'

export async function createPerson(data: CreatePersonInput) {
  return prisma.person.create({ data })
}

export async function getPersonById(id: string) {
  const person = await prisma.person.findUnique({ where: { id } })
  if (!person) throw new AppError(404, 'Personne non trouvée')
  return person
}

export async function updatePerson(id: string, data: UpdatePersonInput) {
  await getPersonById(id)
  return prisma.person.update({ where: { id }, data })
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
    orderBy: { created_at: 'desc' },
    take: 50,
  })
}

export async function listPersons() {
  return prisma.person.findMany({ orderBy: { created_at: 'desc' } })
}
