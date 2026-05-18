import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { CreateJournalEntryInput } from '@/lib/schemas/suivi-maraude.schema'

export async function listJournal(suiviId: string) {
  return prisma.suiviJournalEntry.findMany({
    where: { suivi_id: suiviId },
    orderBy: { created_at: 'asc' },
  })
}

export async function addJournalEntry(suiviId: string, data: CreateJournalEntryInput) {
  const exists = await prisma.suiviMaraude.findUnique({ where: { id: suiviId }, select: { id: true } })
  if (!exists) throw new AppError(404, 'Suivi maraude non trouvé')
  return prisma.suiviJournalEntry.create({
    data: { suivi_id: suiviId, agent: '?', ...data },
  })
}
