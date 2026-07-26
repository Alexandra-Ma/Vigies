import { NextRequest, NextResponse } from 'next/server'
import { UpdateMesureStatutSchema } from '@/lib/schemas/mesure-statut.schema'
import * as MesureStatutService from '@/lib/services/mesure-statut.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const statut = await MesureStatutService.getMesureStatutById(id)
    return NextResponse.json(statut)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMesureStatutSchema.parse(body)
    const statut = await MesureStatutService.updateMesureStatut(id, data)
    return NextResponse.json(statut)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await MesureStatutService.deleteMesureStatut(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
