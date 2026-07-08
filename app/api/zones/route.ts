import { NextRequest, NextResponse } from 'next/server'
import { CreateZoneSchema } from '@/lib/schemas/zone.schema'
import * as ZoneService from '@/lib/services/zone.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const zones = await ZoneService.listZones()
    return NextResponse.json(zones)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateZoneSchema.parse(body)
    const zone = await ZoneService.createZone(data)
    return NextResponse.json(zone, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
