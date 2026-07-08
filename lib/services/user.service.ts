import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import * as AuthService from '@/lib/services/auth.service'
import { sendInvitationEmail } from '@/lib/email'
import type { CreateUserInput, UpdateUserInput } from '@/lib/schemas/user.schema'

const USER_LIST_INCLUDE = { role: true } as const
const USER_OMIT = { password_hash: true } as const

export async function listUsers() {
  return prisma.utilisateur.findMany({
    omit: USER_OMIT,
    include: USER_LIST_INCLUDE,
    orderBy: { created_at: 'desc' },
  })
}

export async function getUserById(id: string) {
  const user = await prisma.utilisateur.findUnique({
    where: { id },
    omit: USER_OMIT,
    include: USER_LIST_INCLUDE,
  })
  if (!user) throw new AppError(404, 'Utilisateur non trouvé')
  return user
}

export async function createUser(data: CreateUserInput) {
  const existing = await prisma.utilisateur.findUnique({ where: { email: data.email } })
  if (existing) throw new AppError(409, 'Un utilisateur avec cet email existe déjà')

  const user = await prisma.utilisateur.create({
    data: {
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      role_id: data.role_id,
      statut: 'PENDING',
    },
    omit: USER_OMIT,
    include: USER_LIST_INCLUDE,
  })

  const { rawToken } = await AuthService.createInvitation(user.id, 'INVITE')
  const inviteUrl = `${process.env.APP_URL ?? 'http://localhost:3000'}/invite/${rawToken}`
  try {
    await sendInvitationEmail(user.email, user.prenom, inviteUrl, 'INVITE')
  } catch (err) {
    console.error("Échec de l'envoi de l'email d'invitation :", err)
  }

  return user
}

export async function updateUser(id: string, data: UpdateUserInput) {
  await getUserById(id)
  return prisma.utilisateur.update({
    where: { id },
    data,
    omit: USER_OMIT,
    include: USER_LIST_INCLUDE,
  })
}

export async function sendPasswordReset(id: string) {
  const user = await getUserById(id)
  const kind = user.statut === 'PENDING' ? 'INVITE' : 'PASSWORD_RESET'
  const { rawToken } = await AuthService.createInvitation(id, kind)
  const inviteUrl = `${process.env.APP_URL ?? 'http://localhost:3000'}/invite/${rawToken}`
  await sendInvitationEmail(user.email, user.prenom, inviteUrl, kind)
}
