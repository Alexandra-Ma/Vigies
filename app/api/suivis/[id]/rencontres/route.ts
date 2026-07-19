import { NextRequest, NextResponse } from 'next/server'
import { AddRencontreEventSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const events = await SuiviService.listRencontreEvents(id)
    return NextResponse.json(events)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = AddRencontreEventSchema.parse(body)
    const event = await SuiviService.addRencontreEvent(id, data)
    return NextResponse.json(event, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
