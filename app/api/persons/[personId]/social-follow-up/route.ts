import { NextRequest, NextResponse } from 'next/server'
import { CreateSocialFollowUpSchema, UpdateSocialFollowUpSchema } from '@/lib/schemas/social-follow-up.schema'
import * as FollowUpService from '@/lib/services/social-follow-up.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const followUp = await FollowUpService.getFollowUp(personId)
    return NextResponse.json(followUp)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const body = await req.json()
    const data = CreateSocialFollowUpSchema.parse(body)
    const followUp = await FollowUpService.createFollowUp(personId, data)
    return NextResponse.json(followUp, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const body = await req.json()
    const data = UpdateSocialFollowUpSchema.parse(body)
    const followUp = await FollowUpService.updateFollowUp(personId, data)
    return NextResponse.json(followUp)
  } catch (err) {
    return handleError(err)
  }
}
