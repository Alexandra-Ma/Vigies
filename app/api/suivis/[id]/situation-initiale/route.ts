import { NextRequest, NextResponse } from 'next/server'
import { UpdateSituationInitialeSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateSituationInitialeSchema.parse(body)
    const situation = await SuiviService.upsertSituationInitiale(id, data)
    return NextResponse.json(situation)
  } catch (err) {
    return handleError(err)
  }
}
