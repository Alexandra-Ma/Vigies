import { NextRequest, NextResponse } from 'next/server'
import { CreateLogementSchema } from '@/lib/schemas/logement.schema'
import * as LogementService from '@/lib/services/logement.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const logements = await LogementService.listLogements()
    return NextResponse.json(logements)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateLogementSchema.parse(body)
    const logement = await LogementService.createLogement(data)
    return NextResponse.json(logement, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
