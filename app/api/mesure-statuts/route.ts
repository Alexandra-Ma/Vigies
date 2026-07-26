import { NextRequest, NextResponse } from 'next/server'
import { CreateMesureStatutSchema } from '@/lib/schemas/mesure-statut.schema'
import * as MesureStatutService from '@/lib/services/mesure-statut.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const statuts = await MesureStatutService.listMesureStatuts()
    return NextResponse.json(statuts)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMesureStatutSchema.parse(body)
    const statut = await MesureStatutService.createMesureStatut(data)
    return NextResponse.json(statut, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
