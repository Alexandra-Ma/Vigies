import { NextRequest, NextResponse } from 'next/server'
import { UpdateSuiviMaraudeSchema } from '@/lib/schemas/suivi-maraude.schema'
import * as SuiviService from '@/lib/services/suivi-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const suivi = await SuiviService.getSuivi(id)
    return NextResponse.json(suivi)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateSuiviMaraudeSchema.parse(body)
    const suivi = await SuiviService.closeSuivi(id, data)
    return NextResponse.json(suivi)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await SuiviService.getSuivi(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
