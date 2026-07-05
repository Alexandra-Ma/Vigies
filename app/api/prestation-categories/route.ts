import { NextRequest, NextResponse } from 'next/server'
import { CreatePrestationCategorieSchema } from '@/lib/schemas/prestation.schema'
import * as PrestationCategorieService from '@/lib/services/prestation-categorie.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const categories = await PrestationCategorieService.listPrestationCategories()
    return NextResponse.json(categories)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreatePrestationCategorieSchema.parse(body)
    const categorie = await PrestationCategorieService.createPrestationCategorie(data)
    return NextResponse.json(categorie, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
