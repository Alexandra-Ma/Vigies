import { NextRequest, NextResponse } from 'next/server'
import * as AuthService from '@/lib/services/auth.service'
import { requireAdminApi } from '@/lib/auth/dal'
import { handleError } from '@/lib/api-utils'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi()
    const { id } = await params
    await AuthService.destroyAllSessionsForUser(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
