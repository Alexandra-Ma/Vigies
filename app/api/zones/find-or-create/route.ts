import { NextRequest, NextResponse } from 'next/server'
import { FindOrCreateZoneSchema } from '@/lib/schemas/zone.schema'
import * as ZoneService from '@/lib/services/zone.service'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = FindOrCreateZoneSchema.parse(body)
    const zone = await ZoneService.findOrCreateZone(data)
    return NextResponse.json(zone)
  } catch (err) {
    return handleError(err)
  }
}
