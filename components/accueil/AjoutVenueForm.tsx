'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Check, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ToggleChip, ToggleTile } from '@/components/ui/ToggleChip'
import { InlineError } from '@/components/ui/InlineError'
import { PersonChip } from '@/components/personne/PersonChip'
import { usePersonSearch } from '@/lib/hooks/usePersonSearch'
import { createCenterVisit, type NewVisitPerson } from '@/lib/api/center-visits'
import { getErrorMessage } from '@/lib/api/http'
import { getPrestationIcon } from '@/lib/prestation-icons'
import { personLabel, initialsOf } from '@/lib/person'
import { ORIGINE_OPTIONS } from '@/lib/labels'
import type { Person } from '@/lib/types'
import type { ObjetAccueil } from './types'

type Tranche = { id: string; label: string }

type NewDraft = { alias: string; description: string; sexe: string; tranche_age_id: string; origine: string }
type SelectedPerson = { kind: 'existing'; person: Person } | ({ kind: 'new' } & NewDraft)

function selectedLabel(p: SelectedPerson): string {
  if (p.kind === 'existing') return personLabel(p.person)
  return p.alias || p.description || 'Nouvelle personne'
}

const EMPTY_DRAFT: NewDraft = { alias: '', description: '', sexe: '', tranche_age_id: '', origine: '' }

function draftToPayload(d: NewDraft): NewVisitPerson {
  const p: NewVisitPerson = {}
  if (d.alias) p.alias = d.alias
  if (d.description) p.description = d.description
  if (d.sexe === 'F' || d.sexe === 'H') p.sexe = d.sexe
  if (d.tranche_age_id) p.tranche_age_id = d.tranche_age_id
  if (d.origine) p.origine = d.origine
  if (!p.alias && !p.description) p.description = `Passage centre — ${new Date().toLocaleDateString('fr-FR')}`
  return p
}

export function AjoutVenueForm({ objetsAccueil, tranchesAge }: { objetsAccueil: ObjetAccueil[]; tranchesAge: Tranche[] }) {
  const router = useRouter()
  const [selected, setSelected] = useState<SelectedPerson[]>([])
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<NewDraft>(EMPTY_DRAFT)
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { results } = usePersonSearch(query)
  const matches = results.slice(0, 5)
  const setDraftField = (key: keyof NewDraft) => (v: string) => setDraft((d) => ({ ...d, [key]: v }))

  const addExisting = (p: Person) => {
    setSelected((prev) => (prev.some((x) => x.kind === 'existing' && x.person.id === p.id) ? prev : [...prev, { kind: 'existing', person: p }]))
    setQuery('')
  }
  const addNew = () => {
    if (!draft.alias && !draft.description) return
    setSelected((prev) => [...prev, { kind: 'new', ...draft }])
    setDraft(EMPTY_DRAFT)
  }
  const removePerson = (i: number) => setSelected((prev) => prev.filter((_, idx) => idx !== i))
  const toggleMotif = (id: string) => setMotif((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))

  const hasCurrentInput = !!(query.trim() || draft.alias || draft.description)
  const canSubmit = (selected.length > 0 || hasCurrentInput) && motif.length > 0

  const handleSubmit = async () => {
    if (!canSubmit || saving) return
    setSaving(true)
    setError(null)
    try {
      const all: SelectedPerson[] = [...selected]
      if (query.trim() && !all.some((p) => p.kind === 'existing')) {
        all.push({ kind: 'new', ...EMPTY_DRAFT, alias: query.trim() })
      } else if ((draft.alias || draft.description) && all.length === 0) {
        all.push({ kind: 'new', ...draft })
      }

      const person_ids = all.filter((p) => p.kind === 'existing').map((p) => (p as { kind: 'existing'; person: Person }).person.id)
      const new_persons = all.filter((p) => p.kind === 'new').map((p) => draftToPayload(p as NewDraft))

      await createCenterVisit({
        person_ids,
        new_persons,
        prestation_ids: motif,
        notes: notes || undefined,
        visit_date: new Date().toISOString(),
      })
      setSubmitted(true)
      setTimeout(() => router.push('/accueil'), 1200)
    } catch (e) {
      setError(getErrorMessage(e))
      setSaving(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 py-20">
        <div className="w-16 h-16 rounded-full bg-(--color-success-soft) flex items-center justify-center">
          <Check size={32} className="text-(--color-success)" strokeWidth={2.5} />
        </div>
        <p className="text-xl font-bold text-(--color-text)">Venue enregistrée</p>
        <p className="text-sm text-(--color-text-muted)">Redirection vers la liste…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card padding="md">
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Personne(s) concernée(s)</h2>

        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {selected.map((p, i) => <PersonChip key={i} label={selectedLabel(p)} onRemove={() => removePerson(i)} />)}
          </div>
        )}

        <div className="relative mb-3">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par alias, description, surnom…"
            className="w-full h-11 pl-9 pr-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
          />
        </div>

        {matches.length > 0 && (
          <div className="border border-(--color-border) rounded-xl overflow-hidden mb-3">
            {matches.map((p) => (
              <div key={p.id} onClick={() => addExisting(p)} className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-(--color-surface-alt) border-b last:border-0 border-(--color-border) transition-colors">
                <div className="w-9 h-9 rounded-xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[13px] shrink-0">{initialsOf(personLabel(p))}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-(--color-text)">{personLabel(p)}</p>
                  {p.description && <p className="text-[12px] text-(--color-text-muted) truncate">{p.description}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 my-3">
          <div className="flex-1 h-px bg-(--color-border)" />
          <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Nouvelle personne</span>
          <div className="flex-1 h-px bg-(--color-border)" />
        </div>

        <div className="space-y-3">
          <input
            value={draft.alias}
            onChange={(e) => setDraftField('alias')(e.target.value)}
            placeholder="Alias / surnom (optionnel)"
            className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
          />

          <div>
            <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Sexe perçu</p>
            <div className="flex gap-2">
              {['F', 'H', '?'].map((s) => (
                <ToggleChip key={s} active={draft.sexe === s} onClick={() => setDraftField('sexe')(draft.sexe === s ? '' : s)} size="lg" className="flex-1">{s}</ToggleChip>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Tranche d&apos;âge</p>
            <div className="grid grid-cols-3 gap-2">
              {tranchesAge.map((a) => (
                <ToggleChip key={a.id} active={draft.tranche_age_id === a.id} onClick={() => setDraftField('tranche_age_id')(draft.tranche_age_id === a.id ? '' : a.id)} size="lg" className="tabular-nums">{a.label}</ToggleChip>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Origine</p>
            <div className="flex flex-wrap gap-2">
              {ORIGINE_OPTIONS.map((o) => (
                <ToggleChip key={o.id} active={draft.origine === o.id} onClick={() => setDraftField('origine')(draft.origine === o.id ? '' : o.id)} size="sm">{o.label}</ToggleChip>
              ))}
            </div>
          </div>

          <input
            value={draft.description}
            onChange={(e) => setDraftField('description')(e.target.value)}
            placeholder="Description physique (vêtements, signes…)"
            className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
          />

          {(draft.alias || draft.description) && (
            <button onClick={addNew} className="w-full h-10 rounded-xl border border-(--color-primary) text-(--color-primary) font-semibold text-[13px] flex items-center justify-center gap-2 hover:bg-(--color-primary-soft) transition-colors cursor-pointer">
              <UserCheck size={15} />Ajouter cette personne au groupe
            </button>
          )}
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
          Objet de la demande · <span className="text-(--color-primary)">{motif.length} sélectionné{motif.length !== 1 ? 's' : ''}</span>
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {objetsAccueil.map((o) => {
            const Icon = getPrestationIcon(o.icon)
            return (
              <ToggleTile key={o.id} active={motif.includes(o.id)} onClick={() => toggleMotif(o.id)} icon={Icon ? <Icon size={20} /> : undefined} label={o.label} />
            )
          })}
        </div>
      </Card>

      <Card padding="md">
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Note libre (optionnelle)</h2>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Observations, besoins, suite à donner…"
          rows={4}
          className="w-full p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors"
        />
      </Card>

      <InlineError message={error} />

      <div className="flex gap-3">
        <Link href="/accueil" className="no-underline flex-1">
          <Button variant="ghost" full>Annuler</Button>
        </Link>
        <Button variant="primary" size="lg" full disabled={!canSubmit || saving} onClick={handleSubmit} icon={<Check size={18} strokeWidth={2.5} />} className="flex-2">
          {saving ? 'Enregistrement…' : 'Enregistrer la venue'}
        </Button>
      </div>
    </div>
  )
}
