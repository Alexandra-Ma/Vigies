import { NextRequest, NextResponse } from 'next/server'
import { SetPasswordSchema } from '@/lib/schemas/auth.schema'
import * as AuthService from '@/lib/services/auth.service'
import { AppError } from '@/lib/errors'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const invitation = await AuthService.getInvitationByToken(token)
    if (!invitation) throw new AppError(404, 'Invitation introuvable ou expirée')
    return NextResponse.json({
      prenom: invitation.utilisateur.prenom,
      email: invitation.utilisateur.email,
      kind: invitation.kind,
    })
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const body = await req.json()
    const { password } = SetPasswordSchema.parse(body)
    await AuthService.acceptInvitation(token, password)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
