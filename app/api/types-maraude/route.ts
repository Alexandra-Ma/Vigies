import { NextRequest, NextResponse } from 'next/server'
import { CreateTypeMaraudeSchema } from '@/lib/schemas/type-maraude.schema'
import * as TypeMaraudeService from '@/lib/services/type-maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const typesMaraude = await TypeMaraudeService.listTypesMaraude()
    return NextResponse.json(typesMaraude)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateTypeMaraudeSchema.parse(body)
    const typeMaraude = await TypeMaraudeService.createTypeMaraude(data)
    return NextResponse.json(typeMaraude, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
