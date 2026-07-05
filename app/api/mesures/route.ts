import { NextRequest, NextResponse } from 'next/server'
import { CreateMesureSchema, ListMesuresQuerySchema } from '@/lib/schemas/mesure.schema'
import * as MesureService from '@/lib/services/mesure.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const { categorie_id } = ListMesuresQuerySchema.parse({
      categorie_id: searchParams.get('categorie_id') ?? undefined,
    })
    const mesures = await MesureService.listMesures({ categorie_id })
    return NextResponse.json(mesures)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMesureSchema.parse(body)
    const mesure = await MesureService.createMesure(data)
    return NextResponse.json(mesure, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
