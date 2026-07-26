import { NextRequest, NextResponse } from 'next/server'
import * as UserService from '@/lib/services/user.service'
import { requireAdminApi } from '@/lib/auth/dal'
import { handleError } from '@/lib/api-utils'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi()
    const { id } = await params
    await UserService.sendPasswordReset(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
