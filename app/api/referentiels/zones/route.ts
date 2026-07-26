import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const zones = await prisma.zone.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
    })
    return NextResponse.json(zones)
  } catch (err) {
    return handleError(err)
  }
}
