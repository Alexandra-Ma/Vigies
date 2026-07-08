import { NextRequest, NextResponse } from 'next/server'
import { UpdateUserSchema } from '@/lib/schemas/user.schema'
import * as UserService from '@/lib/services/user.service'
import { requireAdminApi } from '@/lib/auth/dal'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi()
    const { id } = await params
    const user = await UserService.getUserById(id)
    return NextResponse.json(user)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi()
    const { id } = await params
    const body = await req.json()
    const data = UpdateUserSchema.parse(body)
    const user = await UserService.updateUser(id, data)
    return NextResponse.json(user)
  } catch (err) {
    return handleError(err)
  }
}
