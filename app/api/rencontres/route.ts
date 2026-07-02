import { NextRequest, NextResponse } from 'next/server'
import { CreateRencontreSchema } from '@/lib/schemas/rencontre.schema'
import * as RencontreService from '@/lib/services/rencontre.service'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateRencontreSchema.parse(body)
    const rencontre = await RencontreService.createRencontre(data)
    return NextResponse.json(rencontre, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
