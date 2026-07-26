import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { getCurrentUser } from '@/lib/auth/dal'
import type { CreateJournalEntryInput } from '@/lib/schemas/suivi-maraude.schema'

const journalInclude = {
  utilisateur: { select: { id: true, prenom: true, nom: true } },
} as const

export async function listJournal(suiviId: string) {
  return prisma.suiviJournalEntry.findMany({
    where: { suivi_id: suiviId },
    orderBy: { created_at: 'asc' },
    include: journalInclude,
  })
}

export async function addJournalEntry(suiviId: string, data: CreateJournalEntryInput) {
  const exists = await prisma.suiviMaraude.findUnique({ where: { id: suiviId }, select: { id: true } })
  if (!exists) throw new AppError(404, 'Suivi maraude non trouvé')
  const session = await getCurrentUser().catch(() => null)
  return prisma.suiviJournalEntry.create({
    data: { suivi_id: suiviId, utilisateur_id: session?.user.id ?? null, ...data },
    include: journalInclude,
  })
}
