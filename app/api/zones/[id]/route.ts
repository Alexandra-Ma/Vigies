import { NextRequest, NextResponse } from 'next/server'
import { UpdateZoneSchema } from '@/lib/schemas/zone.schema'
import * as ZoneService from '@/lib/services/zone.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const zone = await ZoneService.getZoneById(id)
    return NextResponse.json(zone)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateZoneSchema.parse(body)
    const zone = await ZoneService.updateZone(id, data)
    return NextResponse.json(zone)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await ZoneService.deleteZone(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
