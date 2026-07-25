import { NextRequest, NextResponse } from 'next/server'
import { CreateCenterVisitSchema } from '@/lib/schemas/center-visit.schema'
import * as CenterVisitService from '@/lib/services/center-visit.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const personId = req.nextUrl.searchParams.get('person_id') ?? undefined
    const visits = await CenterVisitService.listCenterVisits({ personId })
    return NextResponse.json(visits)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateCenterVisitSchema.parse(body)
    const visit = await CenterVisitService.createCenterVisit(data)
    return NextResponse.json(visit, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
