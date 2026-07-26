import { NextRequest, NextResponse } from 'next/server'
import { UpdateSituationFamilialeSchema } from '@/lib/schemas/situation-familiale.schema'
import * as SituationFamilialeService from '@/lib/services/situation-familiale.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const situationFamiliale = await SituationFamilialeService.getSituationFamilialeById(id)
    return NextResponse.json(situationFamiliale)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateSituationFamilialeSchema.parse(body)
    const situationFamiliale = await SituationFamilialeService.updateSituationFamiliale(id, data)
    return NextResponse.json(situationFamiliale)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await SituationFamilialeService.deleteSituationFamiliale(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
