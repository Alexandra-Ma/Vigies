import { NextRequest, NextResponse } from 'next/server'
import { UpdateLogementSchema } from '@/lib/schemas/logement.schema'
import * as LogementService from '@/lib/services/logement.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const logement = await LogementService.getLogementById(id)
    return NextResponse.json(logement)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateLogementSchema.parse(body)
    const logement = await LogementService.updateLogement(id, data)
    return NextResponse.json(logement)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await LogementService.deleteLogement(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
