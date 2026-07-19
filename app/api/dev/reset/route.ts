import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/dal'
import { resetOperationalData } from '@/lib/services/dev.service'
import { handleError } from '@/lib/api-utils'
import { AppError } from '@/lib/errors'

// Réinitialisation des données de test — réservée au mode développement.
export async function POST() {
  try {
    if (process.env.NODE_ENV === 'production') {
      throw new AppError(403, 'Réinitialisation indisponible en production')
    }
    await requireAdminApi()
    const counts = await resetOperationalData()
    return NextResponse.json({ ok: true, counts })
  } catch (err) {
    return handleError(err)
  }
}
