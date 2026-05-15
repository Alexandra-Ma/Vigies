import { NextRequest, NextResponse } from 'next/server'
import { CreateSuiviMaraudeSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const person_id = searchParams.get('person_id') ?? undefined
    const maraude_id = searchParams.get('maraude_id') ?? undefined
    const actifParam = searchParams.get('actif')
    const actif =
      actifParam === 'true' ? true : actifParam === 'false' ? false : undefined

    const suivis = await SuiviService.listSuivis({ person_id, maraude_id, actif })
    return NextResponse.json(suivis)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateSuiviMaraudeSchema.parse(body)
    const suivi = await SuiviService.createSuivi(data)
    return NextResponse.json(suivi, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
