import { NextRequest, NextResponse } from 'next/server'
import { UpsertLogementSchema } from '@/lib/schemas/social-follow-up.schema'
import * as FollowUpService from '@/lib/services/social-follow-up.service'
import { handleError } from '@/lib/api-utils'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ personId: string }> }) {
  try {
    const { personId } = await params
    const body = await req.json()
    const data = UpsertLogementSchema.parse(body)
    const result = await FollowUpService.upsertLogement(personId, data)
    return NextResponse.json(result)
  } catch (err) {
    return handleError(err)
  }
}
