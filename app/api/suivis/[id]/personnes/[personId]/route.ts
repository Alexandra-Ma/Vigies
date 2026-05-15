import { NextRequest, NextResponse } from 'next/server'
import { UpdateSuiviPersonneSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; personId: string }> },
) {
  try {
    const { id, personId } = await params
    const body = await req.json()
    const data = UpdateSuiviPersonneSchema.parse(body)
    const personne = await SuiviService.updatePersonne(id, personId, data)
    return NextResponse.json(personne)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; personId: string }> },
) {
  try {
    const { id, personId } = await params
    await SuiviService.removePersonne(id, personId)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
