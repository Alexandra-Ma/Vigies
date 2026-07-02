import { NextRequest, NextResponse } from 'next/server'
import { UpdateRencontreSchema } from '@/lib/schemas/rencontre.schema'
import * as RencontreService from '@/lib/services/rencontre.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const rencontre = await RencontreService.getRencontreById(id)
    return NextResponse.json(rencontre)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateRencontreSchema.parse(body)
    const rencontre = await RencontreService.updateRencontre(id, data)
    return NextResponse.json(rencontre)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await RencontreService.deleteRencontre(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
