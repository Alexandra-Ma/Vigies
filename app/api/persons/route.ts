import { NextRequest, NextResponse } from 'next/server'
import { CreatePersonSchema } from '@/lib/schemas/person.schema'
import * as PersonService from '@/lib/services/person.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const persons = await PersonService.listPersons()
    return NextResponse.json(persons)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreatePersonSchema.parse(body)
    const person = await PersonService.createPerson(data)
    return NextResponse.json(person, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
