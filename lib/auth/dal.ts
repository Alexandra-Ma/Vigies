import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect, forbidden } from 'next/navigation'
import { AppError } from '@/lib/errors'
import * as AuthService from '@/lib/services/auth.service'
import { SESSION_COOKIE_NAME } from '@/lib/auth/constants'

export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null
  return AuthService.validateSession(token)
})

export async function requireUser() {
  const session = await getCurrentUser()
  if (!session) redirect('/login')
  return session
}

export async function requireAdmin() {
  const session = await requireUser()
  if (session.role.key !== 'ADMINISTRATEUR') forbidden()
  return session
}

export async function requireUserApi() {
  const session = await getCurrentUser()
  if (!session) throw new AppError(401, 'Authentification requise')
  return session
}

export async function requireAdminApi() {
  const session = await requireUserApi()
  if (session.role.key !== 'ADMINISTRATEUR') throw new AppError(403, 'Accès réservé aux administrateurs')
  return session
}
