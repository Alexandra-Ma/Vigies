import { NextRequest, NextResponse } from 'next/server'
import * as RencontreService from '@/lib/services/rencontre.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get('year')
    const year = yearParam ? Number(yearParam) : undefined
    const stats = await RencontreService.getStatsByMonth(year)
    return NextResponse.json(stats)
  } catch (err) {
    return handleError(err)
  }
}
