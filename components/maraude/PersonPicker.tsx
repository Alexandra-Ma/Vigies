'use client'
import { useState, useEffect } from 'react'
import { Plus, Search, X, Loader } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useReferentiel } from '@/lib/hooks/useReferentiel'
import type { PersonneRencontree, ReferentielItem } from '@/lib/types'
import { Button } from '@/components/ui/Button'

type ApiPerson = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
}

function personApiLabel(p: ApiPerson): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function initials(alias: string) {
  return alias.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export function ToggleButton({
  value, active, onClick, className = '',
}: {
  value: string; active: boolean; onClick: () => void; className?: string
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border font-semibold transition-colors cursor-pointer ${className}`}
      style={{
        borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
        background: active ? 'var(--color-primary-soft)' : 'var(--color-surface)',
        color: active ? 'var(--color-primary)' : 'var(--color-text)',
      }}
    >
      {value}
    </button>
  )
}

/**
 * Sélecteur de personnes pour une rencontre : recherche d'une personne existante
 * ou saisie rapide d'une nouvelle. Piloté par `value` / `onChange`.
 * `onAddingChange` remonte l'état du sous-formulaire d'ajout pour que le parent
 * puisse désactiver son bouton de validation tant qu'une saisie est en cours.
 */
export function PersonPicker({
  value,
  onChange,
  onAddingChange,
}: {
  value: PersonneRencontree[]
  onChange: (next: PersonneRencontree[]) => void
  onAddingChange?: (adding: boolean) => void
}) {
  const [addingPerson, setAddingPersonState] = useState(value.length === 0)
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<ApiPerson[]>([])
  const [searching, setSearching] = useState(false)
  const [quickAlias, setQuickAlias] = useState('')
  const [quickSexe, setQuickSexe] = useState('')
  const [quickTrancheAge, setQuickTrancheAge] = useState<ReferentielItem | null>(null)
  const [quickOrigine, setQuickOrigine] = useState('')
  const trancheAges = useReferentiel<ReferentielItem>('/api/referentiels/tranches-age')

  const setAddingPerson = (adding: boolean) => {
    setAddingPersonState(adding)
    onAddingChange?.(adding)
  }

  useEffect(() => {
    if (!query.trim()) { setSearchResults([]); return }
    setSearching(true)
    const t = setTimeout(() => {
      fetch(`/api/persons/search?q=${encodeURIComponent(query)}`)
        .then(r => r.json())
        .then(data => setSearchResults(Array.isArray(data) ? data.slice(0, 5) : []))
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false))
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  const resetAddForm = () => {
    setQuery(''); setSearchResults([]); setQuickAlias(''); setQuickSexe(''); setQuickTrancheAge(null); setQuickOrigine('')
  }

  const addFromSearch = (p: ApiPerson) => {
    onChange([...value, {
      tempId: Math.random().toString(),
      alias: personApiLabel(p),
      sexe: '?',
      trancheAge: null,
      origine: '?',
      isNew: false,
      existingId: p.id,
    }])
    resetAddForm()
    setAddingPerson(false)
  }

  const addFromQuick = () => {
    onChange([...value, {
      tempId: Math.random().toString(),
      alias: quickAlias || 'Inconnu·e',
      sexe: quickSexe || '?',
      trancheAge: quickTrancheAge,
      origine: quickOrigine || '?',
      isNew: true,
    }])
    resetAddForm()
    setAddingPerson(false)
  }

  const removePerson = (tempId: string) => {
    const next = value.filter(p => p.tempId !== tempId)
    onChange(next)
    if (next.length === 0) setAddingPerson(true)
  }

  const canAddQuick = quickAlias !== '' || quickSexe !== '' || quickTrancheAge !== null

  return (
    <>
      {value.length > 0 && (
        <div className="space-y-2">
          <Label size="xs">
            {value.length} personne{value.length > 1 ? 's' : ''} dans cette rencontre
          </Label>
          {value.map(p => (
            <div
              key={p.tempId}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-(--color-border) bg-(--color-surface)"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[12px] shrink-0"
                style={{
                  background: p.isNew ? 'var(--color-warning-soft)' : 'var(--color-primary-soft)',
                  color: p.isNew ? 'var(--color-warning)' : 'var(--color-primary)',
                }}
              >
                {initials(p.alias)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-(--color-text) truncate">{p.alias}</p>
                <p className="text-[11px] text-(--color-text-muted)">
                  {p.sexe} · {p.trancheAge?.label ?? '?'} · {p.origine}
                  {p.isNew && ' · nouveau'}
                </p>
              </div>
              <button
                onClick={() => removePerson(p.tempId)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-(--color-text-faint) hover:bg-(--color-surface-alt) hover:text-(--color-text) transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {addingPerson ? (
        <div className="space-y-3">
          {value.length > 0 && (
            <div className="flex items-center justify-between">
              <Label size="xs">Ajouter une autre personne</Label>
              <button
                onClick={() => { resetAddForm(); setAddingPerson(false) }}
                className="text-[12px] text-(--color-text-muted) hover:text-(--color-text) cursor-pointer"
              >
                Annuler
              </button>
            </div>
          )}

          <div className="relative">
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Alias, description, surnom…"
              icon={<Search size={18} />}
            />
            {searching && (
              <Loader size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-(--color-text-muted) animate-spin" />
            )}
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-2">
              {searchResults.map(p => (
                <Card key={p.id} onClick={() => addFromSearch(p)} padding="sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                      {initials(personApiLabel(p))}
                    </div>
                    <div className="flex-1">
                      <p className="text-[15px] font-semibold text-(--color-text)">{personApiLabel(p)}</p>
                      {p.description && <p className="text-[12px] text-(--color-text-muted)">{p.description}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="space-y-3 pt-1">
            <Label size="xs">Saisie rapide (nouvelle personne)</Label>
            <Input
              value={quickAlias}
              onChange={e => setQuickAlias(e.target.value)}
              placeholder="Alias / surnom (optionnel)"
            />
            <div>
              <Label className="mb-1.5 block">Sexe perçu</Label>
              <div className="flex gap-2">
                {['F', 'H', '?'].map(s => (
                  <ToggleButton
                    key={s} value={s} active={quickSexe === s}
                    onClick={() => setQuickSexe(quickSexe === s ? '' : s)}
                    className="flex-1 h-10 text-[14px]"
                  />
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block">Tranche d&apos;âge</Label>
              <div className="grid grid-cols-3 gap-2">
                {trancheAges.map(t => (
                  <ToggleButton
                    key={t.id} value={t.label} active={quickTrancheAge?.id === t.id}
                    onClick={() => setQuickTrancheAge(quickTrancheAge?.id === t.id ? null : t)}
                    className="h-10 text-[13px] tabular-nums"
                  />
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block">Origine</Label>
              <div className="grid grid-cols-4 gap-2">
                {[['FR', 'Française'], ['UE', 'UE'], ['Hors-UE', 'Hors-UE'], ['?', '?']].map(([val, label]) => (
                  <ToggleButton
                    key={val} value={label} active={quickOrigine === val}
                    onClick={() => setQuickOrigine(quickOrigine === val ? '' : val)}
                    className="h-10 text-[11px]"
                  />
                ))}
              </div>
            </div>
            <Button
              size="md" full
              icon={<Plus size={16} />}
              onClick={addFromQuick}
              disabled={!canAddQuick}
            >
              Ajouter cette personne
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAddingPerson(true)}
          className="w-full h-11 rounded-xl border-2 border-dashed border-(--color-border) text-(--color-text-muted) text-[14px] font-semibold flex items-center justify-center gap-2 hover:border-(--color-primary) hover:text-(--color-primary) transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Ajouter une autre personne
        </button>
      )}
    </>
  )
}
