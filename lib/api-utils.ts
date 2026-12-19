import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { AppError } from '@/lib/errors'

export function handleError(err: unknown): NextResponse {
  if (err instanceof ZodError) {
    return NextResponse.json(
      { error: 'Validation échouée', details: err.issues.map((e) => ({ path: e.path.join('.'), message: e.message })) },
      { status: 400 },
    )
  }
  if (err instanceof AppError) {
    return NextResponse.json({ error: err.message }, { status: err.statusCode })
  }
  console.error(err)
  return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
}
