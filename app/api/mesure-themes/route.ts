import { NextRequest, NextResponse } from 'next/server'
import { CreateMesureThemeSchema } from '@/lib/schemas/mesure.schema'
import * as MesureThemeService from '@/lib/services/mesure-theme.service'
import { handleError } from '@/lib/api-utils'

export async function GET() {
  try {
    const themes = await MesureThemeService.listMesureThemes()
    return NextResponse.json(themes)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateMesureThemeSchema.parse(body)
    const theme = await MesureThemeService.createMesureTheme(data)
    return NextResponse.json(theme, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
