import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { LoginSchema } from '@/lib/schemas/auth.schema'
import * as AuthService from '@/lib/services/auth.service'
import { SESSION_COOKIE_NAME } from '@/lib/auth/constants'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = LoginSchema.parse(body)

    const user = await AuthService.authenticate(email, password)
    const { rawToken, expiresAt } = await AuthService.createSession(user.id)

    const cookieStore = await cookies()
    cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: expiresAt,
    })

    return NextResponse.json({ id: user.id, nom: user.nom, prenom: user.prenom, email: user.email })
  } catch (err) {
    return handleError(err)
  }
}
