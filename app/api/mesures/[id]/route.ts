import { NextRequest, NextResponse } from 'next/server'
import { UpdateMesureSchema } from '@/lib/schemas/mesure.schema'
import * as MesureService from '@/lib/services/mesure.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const mesure = await MesureService.getMesureById(id)
    return NextResponse.json(mesure)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMesureSchema.parse(body)
    const mesure = await MesureService.updateMesure(id, data)
    return NextResponse.json(mesure)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await MesureService.deleteMesure(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
