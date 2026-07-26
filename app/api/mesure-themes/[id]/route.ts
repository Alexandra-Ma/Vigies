import { NextRequest, NextResponse } from 'next/server'
import { UpdateMesureThemeSchema } from '@/lib/schemas/mesure.schema'
import * as MesureThemeService from '@/lib/services/mesure-theme.service'
import { handleError } from '@/lib/api-utils'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const theme = await MesureThemeService.getMesureThemeById(id)
    return NextResponse.json(theme)
  } catch (err) {
    return handleError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = UpdateMesureThemeSchema.parse(body)
    const theme = await MesureThemeService.updateMesureTheme(id, data)
    return NextResponse.json(theme)
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await MesureThemeService.deleteMesureTheme(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return handleError(err)
  }
}
