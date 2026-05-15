import { NextRequest, NextResponse } from 'next/server'
import { SearchPersonSchema } from '@/lib/schemas/person.schema'
import * as PersonService from '@/lib/services/person.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const { q } = SearchPersonSchema.parse(Object.fromEntries(req.nextUrl.searchParams))
    const results = await PersonService.searchPersons(q)
    return NextResponse.json(results)
  } catch (err) {
    return handleError(err)
  }
}
