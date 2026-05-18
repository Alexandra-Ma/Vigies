import { NextRequest, NextResponse } from 'next/server'
import { handleError } from '@/lib/api-utils'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { CreateAccompagnementSchema } from '@/lib/schemas/suivi-maraude.schema'

type Ctx = { params: Promise<{ id: string; personId: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { id, personId } = await params
    const items = await SuiviService.listAccompagnement(id, personId)
    return NextResponse.json(items)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const { id, personId } = await params
    const body = await req.json()
    const data = CreateAccompagnementSchema.parse(body)
    const item = await SuiviService.createAccompagnement(id, personId, data)
    return NextResponse.json(item, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
