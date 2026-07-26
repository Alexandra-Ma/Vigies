'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, MapPin, Plus, Square, Users, Loader } from 'lucide-react'
import type { Encounter, ReferentielItem } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Fab } from '@/components/ui/Fab'
import { EmptyState } from '@/components/ui/EmptyState'
import { useReferentiel } from '@/lib/hooks/useReferentiel'
import { useElapsed } from '@/lib/hooks/useElapsed'
import { InteractionSheet } from '@/components/maraude/InteractionSheet'
import { EncounterCard } from '@/components/maraude/EncounterCard'
import { saveEncounters } from '@/lib/api/rencontres'
import { updateMaraude } from '@/lib/api/maraudes'
import { getMaraudeEnCours, clearMaraudeEnCours, type MaraudeEnCours } from '@/lib/maraude-session'

export default function MaraudeEnCoursPage() {
  const router = useRouter()
  const elapsed = useElapsed()
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [maraudeInfo, setMaraudeInfo] = useState<MaraudeEnCours | null>(null)
  const [terminating, setTerminating] = useState(false)
  const typesMaraude = useReferentiel<ReferentielItem>('/api/referentiels/types-maraude')
  const prestationsRef = useReferentiel<{ id: string; label: string }>('/api/prestations?context=maraude&active=true')

  useEffect(() => {
    setMaraudeInfo(getMaraudeEnCours())
  }, [])

  const totalPersonnes = encounters.reduce((sum, e) => sum + e.personnes.length, 0)
  const editingEncounter = editingId ? encounters.find((e) => e.id === editingId) : undefined

  const handleSheetOpenChange = (open: boolean) => {
    setSheetOpen(open)
    if (!open) setEditingId(null)
  }

  const handleOpenEdit = (enc: Encounter) => {
    setEditingId(enc.id)
    setSheetOpen(true)
  }

  const handleAddEncounter = (e: Omit<Encounter, 'id'>) => {
    if (editingId) {
      setEncounters((prev) => prev.map((enc) => (enc.id === editingId ? { ...e, id: editingId } : enc)))
      setEditingId(null)
    } else {
      setEncounters((prev) => [{ ...e, id: crypto.randomUUID() }, ...prev])
    }
    setSheetOpen(false)
  }

  const handleTerminer = useCallback(async () => {
    if (terminating) return
    setTerminating(true)
    try {
      if (maraudeInfo?.id && encounters.length > 0) {
        await saveEncounters(maraudeInfo.id, encounters)
        await updateMaraude(maraudeInfo.id, { end_time: new Date().toISOString() })
      }
      clearMaraudeEnCours()
      router.push('/maraudes')
    } catch {
      setTerminating(false)
    }
  }, [maraudeInfo, encounters, terminating, router])

  return (
    <div className="relative flex flex-col h-full">
      <div className="sticky top-0 z-10 bg-(--color-surface) border-b border-(--color-border) px-4 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/maraude/nouvelle" className="w-9 h-9 rounded-xl bg-(--color-surface-alt) flex items-center justify-center text-(--color-text) no-underline hover:bg-(--color-border) transition-colors">
            <ChevronLeft size={20} />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-(--color-text-muted) font-medium">
              <MapPin size={11} />{maraudeInfo?.zone ?? 'Maraude'} · en cours
            </div>
            <div className="flex items-baseline gap-4 mt-0.5">
              <span className="text-[22px] font-bold text-(--color-text) tabular-nums font-mono tracking-tight">{elapsed}</span>
              <span className="text-[13px] text-(--color-text-muted) font-semibold">
                <span className="text-(--color-primary) text-[17px] font-bold">{totalPersonnes}</span> personnes
                {encounters.length > 0 && (
                  <span className="ml-1 text-(--color-text-faint)">· {encounters.length} rencontre{encounters.length > 1 ? 's' : ''}</span>
                )}
              </span>
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            icon={terminating ? <Loader size={13} className="animate-spin" /> : <Square size={13} fill="currentColor" />}
            onClick={handleTerminer}
            disabled={terminating}
          >
            {terminating ? 'Enreg…' : 'Terminer'}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-28 space-y-3">
        {encounters.length === 0 ? (
          <EmptyState title="Aucune rencontre encore" description="Appuie sur + pour ajouter" icon={<Users size={40} className="text-(--color-text-faint)" />} />
        ) : (
          encounters.map((e) => (
            <EncounterCard key={e.id} encounter={e} typesMaraude={typesMaraude} prestationsRef={prestationsRef} onEdit={handleOpenEdit} />
          ))
        )}
      </div>

      <Fab onClick={() => setSheetOpen(true)} ariaLabel="Ajouter une rencontre" icon={<Plus size={28} strokeWidth={2.5} />} className="absolute" />

      <InteractionSheet
        open={sheetOpen}
        onOpenChange={handleSheetOpenChange}
        onSubmit={handleAddEncounter}
        initialValues={editingEncounter}
        isEditing={!!editingId}
        typesMaraude={typesMaraude}
      />
    </div>
  )
}
