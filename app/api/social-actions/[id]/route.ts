import { NextRequest, NextResponse } from 'next/server'
import { UpdateSocialActionSchema } from '@/lib/schemas/social-action.schema'
import * as SocialActionService from '@/lib/services/social-action.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const action = await SocialActionService.getSocialActionById(id)
    return NextResponse.json(action)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateSocialActionSchema.parse(body)
    const action = await SocialActionService.updateSocialAction(id, data)
    return NextResponse.json(action)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await SocialActionService.deleteSocialAction(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
