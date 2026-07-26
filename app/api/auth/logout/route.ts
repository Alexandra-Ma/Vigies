import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import * as AuthService from '@/lib/services/auth.service'
import { SESSION_COOKIE_NAME } from '@/lib/auth/constants'
import { handleError } from '@/lib/api-utils'

export async function POST() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
    if (token) await AuthService.destroySession(token)
    cookieStore.delete(SESSION_COOKIE_NAME)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
