import { NextRequest, NextResponse } from 'next/server'
import { UpdatePersonneSituationFinaleSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; personId: string }> },
) {
  try {
    const { id, personId } = await params
    const body = await req.json()
    const data = UpdatePersonneSituationFinaleSchema.parse(body)
    const result = await SuiviService.upsertPersonneSituationFinale(id, personId, data)
    return NextResponse.json(result)
  } catch (err) {
    return handleError(err)
  }
}
