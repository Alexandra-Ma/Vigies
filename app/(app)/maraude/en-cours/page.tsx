'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft, MapPin, Plus, Square, Users, Pencil, Loader,
} from 'lucide-react'
import type { Encounter, ReferentielItem } from '@/lib/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'
import { useReferentiel } from '@/lib/hooks/useReferentiel'
import { InteractionSheet, saveEncounters } from '@/components/maraude/InteractionSheet'

function initials(alias: string) {
  return alias.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function useElapsed() {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const fmt = (s: number) =>
    `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return fmt(elapsed)
}

export default function MaraudeEnCoursPage() {
  const router = useRouter()
  const elapsed = useElapsed()
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [maraudeInfo, setMaraudeInfo] = useState<{ id: string; zone: string; agents: string[] } | null>(null)
  const [terminating, setTerminating] = useState(false)
  const typesMaraude = useReferentiel<ReferentielItem>('/api/referentiels/types-maraude')
  const prestationsRef = useReferentiel<{ id: string; label: string }>('/api/prestations?context=maraude&active=true')

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('maraude_en_cours')
      if (raw) setMaraudeInfo(JSON.parse(raw))
    } catch {}
  }, [])

  const totalPersonnes = encounters.reduce((sum, e) => sum + e.personnes.length, 0)
  const editingEncounter = editingId ? encounters.find(e => e.id === editingId) : undefined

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
      setEncounters(prev => prev.map(enc => enc.id === editingId ? { ...e, id: editingId } : enc))
      setEditingId(null)
    } else {
      setEncounters(prev => [{ ...e, id: Math.random().toString() }, ...prev])
    }
    setSheetOpen(false)
  }

  const handleTerminer = useCallback(async () => {
    if (terminating) return
    setTerminating(true)
    try {
      if (maraudeInfo?.id && encounters.length > 0) {
        await saveEncounters(maraudeInfo.id, encounters)
        await fetch(`/api/maraudes/${maraudeInfo.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ end_time: new Date().toISOString() }),
        })
      }
      sessionStorage.removeItem('maraude_en_cours')
      router.push('/maraudes')
    } catch {
      setTerminating(false)
    }
  }, [maraudeInfo, encounters, terminating, router])

  return (
    <div className="relative flex flex-col h-full">
      {/* Sticky header */}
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

      {/* Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 pb-28 space-y-3">
        {encounters.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-(--color-text-muted)">
            <Users size={40} className="text-(--color-text-faint)" />
            <p className="text-[15px] font-semibold text-(--color-text)">Aucune rencontre encore</p>
            <p className="text-[13px]">Appuie sur + pour ajouter</p>
          </div>
        )}

        {encounters.map(e => {
          const isGroupe = e.personnes.length > 1
          const first = e.personnes[0]

          return (
            <Card key={e.id} padding="md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isGroupe ? (
                    <div className="w-9 h-9 rounded-xl bg-(--color-primary-soft) flex items-center justify-center shrink-0">
                      <Users size={16} className="text-(--color-primary)" />
                    </div>
                  ) : (
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[13px] shrink-0"
                      style={{
                        background: first.isNew ? 'var(--color-warning-soft)' : 'var(--color-primary-soft)',
                        color: first.isNew ? 'var(--color-warning)' : 'var(--color-primary)',
                      }}
                    >
                      {initials(first.alias)}
                    </div>
                  )}
                  <div>
                    {isGroupe ? (
                      <>
                        <p className="text-[15px] font-semibold text-(--color-text)">
                          {e.personnes.map(p => p.alias.split(' ')[0]).join(', ')}
                        </p>
                        <p className="text-[12px] text-(--color-text-muted)">
                          {e.time} · {e.personnes.length} personnes · Suivi
                          {e.mesureType ? ` ${typesMaraude.find(t => t.id === e.mesureType)?.label ?? ''}` : ''}
                          {e.zone ? ` · ${e.zone.label}` : ''}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-[15px] font-semibold text-(--color-text)">{first.alias}</p>
                        <p className="text-[12px] text-(--color-text-muted)">
                          {e.time}
                          {first.trancheAge ? ` · ${first.trancheAge.label}` : ''}
                          {first.sexe && first.sexe !== '?' ? ` · ${first.sexe}` : ''}
                          {e.zone ? ` · ${e.zone.label}` : ''}
                          {first.isNew ? ' · NOUVEAU' : ''}
                        </p>
                      </>
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-(--color-text-muted) flex items-center gap-1">
                  En attente
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {e.presta.map(id => <Badge key={id}>{prestationsRef.find(p => p.id === id)?.label ?? id}</Badge>)}
              </div>
              {e.notes && (
                <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">
                  « {e.notes} »
                </p>
              )}
              <div className="flex justify-end mt-2">
                <button
                  onClick={() => handleOpenEdit(e)}
                  className="flex items-center gap-1 text-[12px] font-semibold text-(--color-text-faint) hover:text-(--color-primary) transition-colors cursor-pointer"
                >
                  <Pencil size={11} />
                  Modifier
                </button>
              </div>
            </Card>
          )
        })}
      </div>

      {/* FAB */}
      <button
        onClick={() => setSheetOpen(true)}
        className="absolute right-5 bottom-6 w-16 h-16 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center shadow-[0_8px_24px_color-mix(in_srgb,var(--color-primary)_40%,transparent)] cursor-pointer z-10 hover:bg-(--color-primary-hover) transition-colors active:scale-95"
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>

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
