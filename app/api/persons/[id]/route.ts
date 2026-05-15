import { NextRequest, NextResponse } from 'next/server'
import { UpdatePersonSchema } from '@/lib/schemas/person.schema'
import * as PersonService from '@/lib/services/person.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const person = await PersonService.getPersonById(id)
    return NextResponse.json(person)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdatePersonSchema.parse(body)
    const person = await PersonService.updatePerson(id, data)
    return NextResponse.json(person)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await PersonService.deletePerson(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
