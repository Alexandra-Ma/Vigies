import { NextRequest, NextResponse } from 'next/server'
import { UpdatePrestationSchema } from '@/lib/schemas/prestation.schema'
import * as PrestationService from '@/lib/services/prestation.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const prestation = await PrestationService.getPrestationById(id)
    return NextResponse.json(prestation)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdatePrestationSchema.parse(body)
    const prestation = await PrestationService.updatePrestation(id, data)
    return NextResponse.json(prestation)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await PrestationService.deletePrestation(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
