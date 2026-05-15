import { NextRequest, NextResponse } from 'next/server'
import { CreateMaraudeSchema } from '@/lib/schemas/maraude.schema'
import * as MaraudeService from '@/lib/services/maraude.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const maraudes = await MaraudeService.listMaraudes()
    return NextResponse.json(maraudes)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMaraudeSchema.parse(body)
    const maraude = await MaraudeService.createMaraude(data)
    return NextResponse.json(maraude, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
