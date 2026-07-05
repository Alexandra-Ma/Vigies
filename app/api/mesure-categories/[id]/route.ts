import { NextRequest, NextResponse } from 'next/server'
import { UpdateMesureCategorieSchema } from '@/lib/schemas/mesure.schema'
import * as MesureCategorieService from '@/lib/services/mesure-categorie.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const categorie = await MesureCategorieService.getMesureCategorieById(id)
    return NextResponse.json(categorie)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMesureCategorieSchema.parse(body)
    const categorie = await MesureCategorieService.updateMesureCategorie(id, data)
    return NextResponse.json(categorie)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await MesureCategorieService.deleteMesureCategorie(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
