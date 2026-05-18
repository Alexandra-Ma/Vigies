import { NextRequest, NextResponse } from 'next/server'
import { handleError } from '@/lib/api-utils'
import { listJournal, addJournalEntry } from '@/lib/services/suivi-journal.service'
import { CreateJournalEntrySchema } from '@/lib/schemas/suivi-maraude.schema'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const entries = await listJournal(id)
    return NextResponse.json(entries)
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = CreateJournalEntrySchema.parse(body)
    const entry = await addJournalEntry(id, data)
    return NextResponse.json(entry, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
