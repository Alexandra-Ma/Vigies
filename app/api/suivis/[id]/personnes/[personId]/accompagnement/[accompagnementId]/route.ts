import { NextRequest, NextResponse } from 'next/server'
import { handleError } from '@/lib/api-utils'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { UpdateAccompagnementSchema } from '@/lib/schemas/suivi-maraude.schema'

type Ctx = { params: Promise<{ id: string; personId: string; accompagnementId: string }> }

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id, personId, accompagnementId } = await params
    const body = await req.json()
    const data = UpdateAccompagnementSchema.parse(body)
    const item = await SuiviService.updateAccompagnement(id, personId, accompagnementId, data)
    return NextResponse.json(item)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id, personId, accompagnementId } = await params
    await SuiviService.deleteAccompagnement(id, personId, accompagnementId)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
