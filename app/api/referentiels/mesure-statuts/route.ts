import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const statuts = await prisma.mesureStatut.findMany({
      where: { is_published: true },
      orderBy: { sort_order: 'asc' },
      select: { id: true, label: true, color: true, sort_order: true, is_default: true, is_terminal: true },
    })
    return NextResponse.json(statuts)
  } catch (err) {
    return handleError(err)
  }
}
