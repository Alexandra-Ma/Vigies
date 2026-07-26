import { NextRequest, NextResponse } from 'next/server'
import { CreateUserSchema } from '@/lib/schemas/user.schema'
import * as UserService from '@/lib/services/user.service'
import { requireAdminApi } from '@/lib/auth/dal'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    await requireAdminApi()
    const users = await UserService.listUsers()
    return NextResponse.json(users)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminApi()
    const body = await req.json()
    const data = CreateUserSchema.parse(body)
    const user = await UserService.createUser(data)
    return NextResponse.json(user, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
