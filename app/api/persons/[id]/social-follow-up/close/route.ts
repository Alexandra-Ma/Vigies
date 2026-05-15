import { NextRequest, NextResponse } from 'next/server'
import { CloseFollowUpSchema } from '@/lib/schemas/social-follow-up.schema'
import * as FollowUpService from '@/lib/services/social-follow-up.service'
import { handleError } from '@/lib/api-utils'
import type { HousingResult } from '@prisma/client'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const { final_housing_situation } = CloseFollowUpSchema.parse(body)
    const followUp = await FollowUpService.closeFollowUp(id, final_housing_situation as HousingResult)
    return NextResponse.json(followUp)
  } catch (err) {
    return handleError(err)
  }
}
