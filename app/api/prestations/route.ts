import { NextRequest, NextResponse } from 'next/server'
import { CreatePrestationSchema, ListPrestationsQuerySchema } from '@/lib/schemas/prestation.schema'
import * as PrestationService from '@/lib/services/prestation.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const { context, categorie_id } = ListPrestationsQuerySchema.parse({
      context: searchParams.get('context') ?? undefined,
      categorie_id: searchParams.get('categorie_id') ?? undefined,
    })
    const activeParam = searchParams.get('active')
    const active = activeParam === 'true' ? true : activeParam === 'false' ? false : undefined
    const withUsage = searchParams.get('withUsage') === 'true'

    const prestations = await PrestationService.listPrestations({ context, categorie_id, active })

    if (!withUsage) return NextResponse.json(prestations)

    const usage = await PrestationService.getUsageCounts()
    return NextResponse.json(prestations.map(p => ({ ...p, uses: usage[p.label] ?? 0 })))
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreatePrestationSchema.parse(body)
    const prestation = await PrestationService.createPrestation(data)
    return NextResponse.json(prestation, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
