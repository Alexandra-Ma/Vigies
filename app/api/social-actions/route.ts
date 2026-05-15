import { NextRequest, NextResponse } from 'next/server'
import { CreateSocialActionSchema, ListSocialActionsQuerySchema } from '@/lib/schemas/social-action.schema'
import * as SocialActionService from '@/lib/services/social-action.service'
import { handleError } from '@/lib/api-utils'
import type { ActionType } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const { person_id, action_type } = ListSocialActionsQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    )
    const actions = await SocialActionService.listSocialActions({
      person_id,
      action_type: action_type as ActionType | undefined,
    })
    return NextResponse.json(actions)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateSocialActionSchema.parse(body)
    const action = await SocialActionService.createSocialAction(data)
    return NextResponse.json(action, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
