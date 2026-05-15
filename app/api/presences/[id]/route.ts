import { NextRequest, NextResponse } from 'next/server'
import { UpdateMaraudePresenceSchema } from '@/lib/schemas/maraude-presence.schema'
import * as PresenceService from '@/lib/services/maraude-presence.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const presence = await PresenceService.getPresenceById(id)
    return NextResponse.json(presence)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMaraudePresenceSchema.parse(body)
    const presence = await PresenceService.updatePresence(id, data)
    return NextResponse.json(presence)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await PresenceService.deletePresence(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
