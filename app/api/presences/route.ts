import { NextRequest, NextResponse } from 'next/server'
import { CreateMaraudePresenceSchema } from '@/lib/schemas/maraude-presence.schema'
import * as PresenceService from '@/lib/services/maraude-presence.service'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMaraudePresenceSchema.parse(body)
    const presence = await PresenceService.createMaraudePresence(data)
    return NextResponse.json(presence, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
