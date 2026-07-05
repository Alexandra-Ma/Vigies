import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { logAudit, diffObjects } from '@/lib/services/audit.service'
import type { CreatePersonInput, UpdatePersonInput } from '@/lib/schemas/person.schema'

export async function createPerson(data: CreatePersonInput) {
  const result = await prisma.person.create({ data })
  await logAudit('Person', result.id, 'CREATE', null)
  return result
}

export async function getPersonById(id: string) {
  const person = await prisma.person.findUnique({ where: { id } })
  if (!person) throw new AppError(404, 'Personne non trouvée')
  return person
}

export async function updatePerson(id: string, data: UpdatePersonInput) {
  const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at'])
  const before = await getPersonById(id)
  const result = await prisma.person.update({ where: { id }, data })
  const changes = diffObjects(
    before as Record<string, unknown>,
    result as Record<string, unknown>,
  ).filter(c => !SYSTEM_FIELDS.has(c.field))
  if (changes.length > 0) await logAudit('Person', id, 'UPDATE', changes)
  return result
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
