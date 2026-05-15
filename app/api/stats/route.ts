import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getConsolidatedStats } from '@/lib/services/stats.service'
import { handleError } from '@/lib/api-utils'

const StatsQuerySchema = z.object({
  year: z.string().regex(/^\d{4}$/, "L'année doit être au format YYYY").transform(Number).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const { year } = StatsQuerySchema.parse(Object.fromEntries(req.nextUrl.searchParams))
    const stats = await getConsolidatedStats(year)
    return NextResponse.json(stats)
  } catch (err) {
    return handleError(err)
  }
}
