import { NextRequest, NextResponse } from 'next/server'
import { UpdateTrancheAgeSchema } from '@/lib/schemas/tranche-age.schema'
import * as TrancheAgeService from '@/lib/services/tranche-age.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const trancheAge = await TrancheAgeService.getTrancheAgeById(id)
    return NextResponse.json(trancheAge)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateTrancheAgeSchema.parse(body)
    const trancheAge = await TrancheAgeService.updateTrancheAge(id, data)
    return NextResponse.json(trancheAge)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await TrancheAgeService.deleteTrancheAge(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
