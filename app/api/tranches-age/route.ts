import { NextRequest, NextResponse } from 'next/server'
import { CreateTrancheAgeSchema } from '@/lib/schemas/tranche-age.schema'
import * as TrancheAgeService from '@/lib/services/tranche-age.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const tranchesAge = await TrancheAgeService.listTranchesAge()
    return NextResponse.json(tranchesAge)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateTrancheAgeSchema.parse(body)
    const trancheAge = await TrancheAgeService.createTrancheAge(data)
    return NextResponse.json(trancheAge, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
