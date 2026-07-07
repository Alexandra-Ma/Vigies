import { NextRequest, NextResponse } from 'next/server'
import { UpdateRessourceFinanciereSchema } from '@/lib/schemas/ressource-financiere.schema'
import * as RessourceFinanciereService from '@/lib/services/ressource-financiere.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const ressource = await RessourceFinanciereService.getRessourceFinanciereById(id)
    return NextResponse.json(ressource)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateRessourceFinanciereSchema.parse(body)
    const ressource = await RessourceFinanciereService.updateRessourceFinanciere(id, data)
    return NextResponse.json(ressource)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await RessourceFinanciereService.deleteRessourceFinanciere(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
