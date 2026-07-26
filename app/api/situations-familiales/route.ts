import { NextRequest, NextResponse } from 'next/server'
import { CreateSituationFamilialeSchema } from '@/lib/schemas/situation-familiale.schema'
import * as SituationFamilialeService from '@/lib/services/situation-familiale.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const situationsFamiliales = await SituationFamilialeService.listSituationsFamiliales()
    return NextResponse.json(situationsFamiliales)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateSituationFamilialeSchema.parse(body)
    const situationFamiliale = await SituationFamilialeService.createSituationFamiliale(data)
    return NextResponse.json(situationFamiliale, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
