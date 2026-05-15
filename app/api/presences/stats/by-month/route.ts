import { NextRequest, NextResponse } from 'next/server'
import * as PresenceService from '@/lib/services/maraude-presence.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get('year')
    const year = yearParam ? Number(yearParam) : undefined
    const stats = await PresenceService.getStatsByMonth(year)
    return NextResponse.json(stats)
  } catch (err) {
    return handleError(err)
  }
}
