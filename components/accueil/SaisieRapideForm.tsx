'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Check, Plus, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/Button'
import { ToggleChip } from '@/components/ui/ToggleChip'
import { InlineError } from '@/components/ui/InlineError'
import { PersonChip } from '@/components/personne/PersonChip'
import { usePersonSearch } from '@/lib/hooks/usePersonSearch'
import { createCenterVisit } from '@/lib/api/center-visits'
import { getErrorMessage } from '@/lib/api/http'
import { getPrestationIcon } from '@/lib/prestation-icons'
import { personLabel, initialsOf } from '@/lib/person'
import { formatTime } from '@/lib/format'
import type { Person } from '@/lib/types'
import type { ObjetAccueil, VenueItem } from './types'

type SelectedPerson = { kind: 'existing'; person: Person } | { kind: 'new'; alias: string }

export function SaisieRapideForm({ objetsAccueil, onCreated, onClose }: {
  objetsAccueil: ObjetAccueil[]
  onCreated: (v: VenueItem) => void
  onClose?: () => void
}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<SelectedPerson[]>([])
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { results } = usePersonSearch(query)
  const matches = results.slice(0, 5)
  const showMatches = query.trim().length > 0 && matches.length > 0

  const addPerson = (p: SelectedPerson) => {
    setSelected((prev) => {
      if (p.kind === 'existing' && prev.some((x) => x.kind === 'existing' && x.person.id === p.person.id)) return prev
      return [...prev, p]
    })
    setQuery('')
  }
  const removePerson = (i: number) => setSelected((prev) => prev.filter((_, idx) => idx !== i))
  const toggleMotif = (id: string) => setMotif((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))

  const canSubmit = (selected.length > 0 || query.trim().length > 0) && motif.length > 0

  const handleSubmit = async () => {
    if (!canSubmit || saving) return
    setSaving(true)
    setError(null)
    try {
      const person_ids = selected.filter((p) => p.kind === 'existing').map((p) => (p as { kind: 'existing'; person: Person }).person.id)
      const newSelected = selected.filter((p) => p.kind === 'new').map((p) => ({ alias: (p as { kind: 'new'; alias: string }).alias }))
      const new_persons = query.trim() && selected.length === 0 ? [{ alias: query.trim() }] : newSelected

      const created = await createCenterVisit({
        person_ids,
        new_persons,
        prestation_ids: motif,
        notes: notes || undefined,
        visit_date: new Date().toISOString(),
      })

      onCreated({
        id: created.id,
        heure: formatTime(new Date()),
        personnes: created.persons.map((p) => ({ id: p.person_id, label: personLabel(p.person) })),
        motif: motif.map((id) => objetsAccueil.find((o) => o.id === id)?.label ?? id),
        notes: notes || null,
        agent: 'Moi',
        isFresh: true,
      })
      setQuery(''); setSelected([]); setMotif([]); setNotes('')
      onClose?.()
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-(--color-surface) overflow-hidden">
      <div className="px-5 py-4 border-b border-(--color-border) flex items-start justify-between">
        <div>
          <Label size="xs">Nouvelle venue</Label>
          <p className="text-[17px] font-bold text-(--color-text) mt-0.5">Saisie rapide</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="ml-4 mt-0.5 text-(--color-text-faint) hover:text-(--color-text) transition-colors cursor-pointer">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="px-5 py-4 space-y-4">
        <div>
          <Label size="xs" className="mb-1.5 block">
            Personne{selected.length > 1 ? 's' : ''} concernée{selected.length > 1 ? 's' : ''}
          </Label>

          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {selected.map((p, i) => (
                <PersonChip key={i} label={p.kind === 'existing' ? personLabel(p.person) : p.alias} onRemove={() => removePerson(i)} />
              ))}
            </div>
          )}

          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={selected.length > 0 ? 'Ajouter une personne…' : 'Nom, alias, description…'}
            icon={<Search size={15} />}
            className="h-10 text-sm pl-9"
          />

          {showMatches && (
            <div className="mt-1.5 border border-(--color-border) rounded-lg overflow-hidden">
              {matches.map((p) => (
                <div
                  key={p.id}
                  onClick={() => addPerson({ kind: 'existing', person: p })}
                  className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-(--color-surface-alt) border-b last:border-0 border-(--color-border) transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[11px] shrink-0">
                    {initialsOf(personLabel(p))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-(--color-text)">{personLabel(p)}</p>
                    {p.description && <p className="text-[11px] text-(--color-text-muted) truncate">{p.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {query.trim() && !showMatches && (
            <p className="mt-1.5 text-[12px] text-(--color-text-muted) px-1">Aucun résultat — sera enregistré comme nouvelle personne.</p>
          )}
        </div>

        <div>
          <Label size="xs" className="mb-2 block">Objet de la demande</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {objetsAccueil.map((o) => {
              const Icon = getPrestationIcon(o.icon)
              return (
                <ToggleChip
                  key={o.id}
                  active={motif.includes(o.id)}
                  onClick={() => toggleMotif(o.id)}
                  size="md"
                  showCheck
                  icon={Icon ? <Icon size={14} /> : undefined}
                  className="justify-start text-left"
                >
                  {o.label}
                </ToggleChip>
              )
            })}
          </div>
        </div>

        <div>
          <Label size="xs" className="mb-1.5 block">Note (optionnel)</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Observations, suite à donner…" rows={3} className="text-[13px] rounded-lg py-2.5" />
        </div>

        <InlineError message={error} />

        <Button full disabled={!canSubmit || saving} onClick={handleSubmit} icon={<Check size={15} strokeWidth={3} />}>
          {saving ? 'Enregistrement…' : 'Enregistrer la venue'}
        </Button>

        <Link href="/accueil/ajout" className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-(--color-primary) no-underline hover:underline">
          <Plus size={13} />Formulaire complet
        </Link>
      </div>
    </div>
  )
}
