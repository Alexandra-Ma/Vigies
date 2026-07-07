import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const situationsFamiliales = await prisma.situationFamiliale.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
    })
    return NextResponse.json(situationsFamiliales)
  } catch (err) {
    return handleError(err)
  }
}
