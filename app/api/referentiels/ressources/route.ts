import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const ressources = await prisma.ressourceFinanciere.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
    })
    return NextResponse.json(ressources)
  } catch (err) {
    return handleError(err)
  }
}
