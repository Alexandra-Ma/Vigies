import { NextRequest, NextResponse } from 'next/server'
import { CreateRessourceFinanciereSchema } from '@/lib/schemas/ressource-financiere.schema'
import * as RessourceFinanciereService from '@/lib/services/ressource-financiere.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const ressources = await RessourceFinanciereService.listRessourcesFinancieres()
    return NextResponse.json(ressources)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateRessourceFinanciereSchema.parse(body)
    const ressource = await RessourceFinanciereService.createRessourceFinanciere(data)
    return NextResponse.json(ressource, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
