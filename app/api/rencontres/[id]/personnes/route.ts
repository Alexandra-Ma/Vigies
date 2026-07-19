import { NextRequest, NextResponse } from 'next/server'
import { AddRencontrePersonnesSchema } from '@/lib/schemas/rencontre.schema'
import * as RencontreService from '@/lib/services/rencontre.service'
import { handleError } from '@/lib/api-utils'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = AddRencontrePersonnesSchema.parse(body)
    const rencontre = await RencontreService.addPersonnesToRencontre(id, data)
    return NextResponse.json(rencontre, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
