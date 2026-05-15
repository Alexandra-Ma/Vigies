import { NextRequest, NextResponse } from 'next/server'
import { UpsertSocialProfileSchema } from '@/lib/schemas/social-profile.schema'
import * as SocialProfileService from '@/lib/services/social-profile.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const profile = await SocialProfileService.getSocialProfile(personId)
    return NextResponse.json(profile)
  } catch (err) {
    return handleError(err)
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const body = await req.json()
    const data = UpsertSocialProfileSchema.parse(body)
    const profile = await SocialProfileService.upsertSocialProfile(personId, data)
    return NextResponse.json(profile)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    await SocialProfileService.deleteSocialProfile(personId)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
