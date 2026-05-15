import { NextRequest, NextResponse } from 'next/server'
import { UpdateMaraudeSchema } from '@/lib/schemas/maraude.schema'
import * as MaraudeService from '@/lib/services/maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const maraude = await MaraudeService.getMaraudeById(id)
    return NextResponse.json(maraude)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMaraudeSchema.parse(body)
    const maraude = await MaraudeService.updateMaraude(id, data)
    return NextResponse.json(maraude)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await MaraudeService.deleteMaraude(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
