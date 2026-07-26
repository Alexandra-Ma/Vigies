import { NextResponse } from 'next/server'
import * as RoleService from '@/lib/services/role.service'
import { requireAdminApi } from '@/lib/auth/dal'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    await requireAdminApi()
    const roles = await RoleService.listRoles()
    return NextResponse.json(roles)
  } catch (err) {
    return handleError(err)
  }
}
