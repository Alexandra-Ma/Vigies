import { NextRequest, NextResponse } from 'next/server'
import { UpdateTypeMaraudeSchema } from '@/lib/schemas/type-maraude.schema'
import * as TypeMaraudeService from '@/lib/services/type-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const typeMaraude = await TypeMaraudeService.getTypeMaraudeById(id)
    return NextResponse.json(typeMaraude)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateTypeMaraudeSchema.parse(body)
    const typeMaraude = await TypeMaraudeService.updateTypeMaraude(id, data)
    return NextResponse.json(typeMaraude)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await TypeMaraudeService.deleteTypeMaraude(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
