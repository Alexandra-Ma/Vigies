import { prisma } from '@/lib/prisma'
import { AuditAction, Prisma } from '@prisma/client'
import { getCurrentUser } from '@/lib/auth/dal'

export type AuditChange = {
  field: string
  from: unknown
  to: unknown
}

export type AuditContext = {
  utilisateurId?: string
  utilisateurNom?: string
}

export async function logAudit(
  entityType: string,
  entityId: string,
  action: AuditAction,
  changes: AuditChange[] | null,
  ctx?: AuditContext,
): Promise<void> {
  // À défaut de ctx explicite, on attribue à l'utilisateur authentifié de la requête.
  let utilisateurId = ctx?.utilisateurId ?? null
  let utilisateurNom = ctx?.utilisateurNom ?? null
  if (!ctx) {
    const session = await getCurrentUser().catch(() => null)
    if (session) {
      utilisateurId = session.user.id
      utilisateurNom = `${session.user.prenom} ${session.user.nom}`
    }
  }
  await prisma.auditLog.create({
    data: {
      entity_type: entityType,
      entity_id: entityId,
      action,
      changes: changes ? (changes as unknown as Prisma.InputJsonValue) : undefined,
      utilisateur_id: utilisateurId,
      utilisateur_nom: utilisateurNom,
    },
  })
}

// Calcule le diff entre deux objets plats et retourne les champs modifiés
export function diffObjects(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): AuditChange[] {
  const changes: AuditChange[] = []
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])
  for (const field of allKeys) {
    const from = before[field] ?? null
    const to = after[field] ?? null
    if (JSON.stringify(from) !== JSON.stringify(to)) {
      changes.push({ field, from, to })
    }
  }
  return changes
}
