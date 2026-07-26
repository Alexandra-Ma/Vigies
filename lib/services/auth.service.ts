import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import type { Invitation, InvitationKind, Role, Utilisateur } from '@prisma/client'

const BCRYPT_ROUNDS = 12
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000
const INVITATION_DURATION_MS = 24 * 60 * 60 * 1000

function generateToken() {
  return crypto.randomBytes(32).toString('base64url')
}

function hashToken(rawToken: string) {
  return crypto.createHash('sha256').update(rawToken).digest('hex')
}

export async function authenticate(email: string, password: string): Promise<Utilisateur> {
  const user = await prisma.utilisateur.findUnique({ where: { email } })
  if (!user || user.statut !== 'ACTIVE' || !user.password_hash) {
    throw new AppError(401, 'Identifiants invalides')
  }
  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) throw new AppError(401, 'Identifiants invalides')
  return user
}

export async function createSession(utilisateurId: string, meta?: { userAgent?: string; ip?: string }) {
  const rawToken = generateToken()
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS)

  await prisma.$transaction([
    prisma.session.create({
      data: {
        utilisateur_id: utilisateurId,
        token_hash: hashToken(rawToken),
        user_agent: meta?.userAgent,
        ip_address: meta?.ip,
        expires_at: expiresAt,
      },
    }),
    prisma.utilisateur.update({
      where: { id: utilisateurId },
      data: { last_login_at: new Date() },
    }),
  ])

  return { rawToken, expiresAt }
}

export async function validateSession(rawToken: string): Promise<{ user: Utilisateur; role: Role } | null> {
  const session = await prisma.session.findUnique({
    where: { token_hash: hashToken(rawToken) },
    include: { utilisateur: { include: { role: true } } },
  })
  if (!session || session.expires_at < new Date()) return null
  if (session.utilisateur.statut !== 'ACTIVE') return null

  const { role, ...user } = session.utilisateur
  return { user, role }
}

export async function destroySession(rawToken: string) {
  await prisma.session.deleteMany({ where: { token_hash: hashToken(rawToken) } })
}

export async function destroyAllSessionsForUser(utilisateurId: string) {
  await prisma.session.deleteMany({ where: { utilisateur_id: utilisateurId } })
}

export async function createInvitation(utilisateurId: string, kind: InvitationKind) {
  const rawToken = generateToken()
  const expiresAt = new Date(Date.now() + INVITATION_DURATION_MS)

  await prisma.invitation.updateMany({
    where: { utilisateur_id: utilisateurId, used_at: null },
    data: { used_at: new Date() },
  })

  await prisma.invitation.create({
    data: {
      utilisateur_id: utilisateurId,
      token_hash: hashToken(rawToken),
      kind,
      expires_at: expiresAt,
    },
  })

  return { rawToken, expiresAt }
}

export async function getInvitationByToken(rawToken: string): Promise<(Invitation & { utilisateur: Utilisateur }) | null> {
  const invitation = await prisma.invitation.findUnique({
    where: { token_hash: hashToken(rawToken) },
    include: { utilisateur: true },
  })
  if (!invitation || invitation.used_at || invitation.expires_at < new Date()) return null
  return invitation
}

export async function acceptInvitation(rawToken: string, password: string) {
  const invitation = await getInvitationByToken(rawToken)
  if (!invitation) throw new AppError(400, "Lien d'invitation invalide ou expiré")

  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS)

  await prisma.$transaction([
    prisma.utilisateur.update({
      where: { id: invitation.utilisateur_id },
      data: { password_hash, statut: 'ACTIVE' },
    }),
    prisma.invitation.update({
      where: { id: invitation.id },
      data: { used_at: new Date() },
    }),
  ])
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS)
}
