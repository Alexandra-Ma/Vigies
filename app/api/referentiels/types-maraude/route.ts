import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const typesMaraude = await prisma.typeMaraude.findMany({
      where: { archived: false },
      orderBy: { label: 'asc' },
    })
    return NextResponse.json(typesMaraude)
  } catch (err) {
    return handleError(err)
  }
}
