import { NextRequest, NextResponse } from 'next/server'
import { UpdateCenterVisitSchema } from '@/lib/schemas/center-visit.schema'
import * as CenterVisitService from '@/lib/services/center-visit.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const visit = await CenterVisitService.getCenterVisitById(Number(id))
    return NextResponse.json(visit)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateCenterVisitSchema.parse(body)
    const visit = await CenterVisitService.updateCenterVisit(Number(id), data)
    return NextResponse.json(visit)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await CenterVisitService.deleteCenterVisit(Number(id))
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
