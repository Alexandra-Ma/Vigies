import { NextRequest, NextResponse } from 'next/server'
import { ProcessRencontreSuiviSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = ProcessRencontreSuiviSchema.parse({ ...body, rencontre_id: id })
    const result = await SuiviService.processRencontreSuivi(data)
    return NextResponse.json(result, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
