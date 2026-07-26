import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const themes = await prisma.mesureTheme.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
      include: {
        categories: {
          where: { archived: false },
          orderBy: { label: 'asc' },
          include: {
            mesures: {
              where: { archived: false },
              orderBy: { label: 'asc' },
            },
          },
        },
      },
    })
    return NextResponse.json(themes)
  } catch (err) {
    return handleError(err)
  }
}
