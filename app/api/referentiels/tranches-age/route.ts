import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const tranchesAge = await prisma.trancheAge.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
    })
    return NextResponse.json(tranchesAge)
  } catch (err) {
    return handleError(err)
  }
}
