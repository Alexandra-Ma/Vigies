import { NextRequest, NextResponse } from 'next/server'
import { UpdatePrestationCategorieSchema } from '@/lib/schemas/prestation.schema'
import * as PrestationCategorieService from '@/lib/services/prestation-categorie.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categorie = await PrestationCategorieService.getPrestationCategorieById(id)
    return NextResponse.json(categorie)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdatePrestationCategorieSchema.parse(body)
    const categorie = await PrestationCategorieService.updatePrestationCategorie(id, data)
    return NextResponse.json(categorie)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await PrestationCategorieService.deletePrestationCategorie(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
