import { NextRequest, NextResponse } from 'next/server'
import { CreateMesureCategorieSchema, ListMesureCategoriesQuerySchema } from '@/lib/schemas/mesure.schema'
import * as MesureCategorieService from '@/lib/services/mesure-categorie.service'
import { handleError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const { theme_id } = ListMesureCategoriesQuerySchema.parse({
      theme_id: searchParams.get('theme_id') ?? undefined,
    })
    const categories = await MesureCategorieService.listMesureCategories({ theme_id })
    return NextResponse.json(categories)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMesureCategorieSchema.parse(body)
    const categorie = await MesureCategorieService.createMesureCategorie(data)
    return NextResponse.json(categorie, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
