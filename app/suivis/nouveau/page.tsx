'use client'
import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Plus, Search, X, Check } from 'lucide-react'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// ── Libellés enums ──────────────────────────────────────────
const SEXE_OPTIONS = [{ val: 'H', label: 'H' }, { val: 'F', label: 'F' }]
const AGE_OPTIONS = [
  { val: 'AGE_0_6', label: '0-6' }, { val: 'AGE_7_15', label: '7-15' },
  { val: 'AGE_16_24', label: '16-24' }, { val: 'AGE_25_36', label: '25-36' },
  { val: 'AGE_37_45', label: '37-45' }, { val: 'AGE_46_59', label: '46-59' },
  { val: 'AGE_60_PLUS', label: '60+' },
]
const ORIGINE_OPTIONS = [
  { val: 'NATIONALITE_FRANCAISE', label: 'Française' },
  { val: 'UE', label: 'UE' },
  { val: 'HORS_UE', label: 'Hors-UE' },
  { val: 'ORIGINE_DEPARTEMENT', label: 'Dép. 66' },
  { val: 'AUTRE_DEPARTEMENT', label: 'Autre dép.' },
]
const RESSOURCE_OPTIONS = [
  { val: 'SANS_RESSOURCES', label: 'Sans ressources' },
  { val: 'RSA_SOCLE', label: 'RSA socle' },
  { val: 'RSA_ACTIVITE', label: 'RSA activité' },
  { val: 'RSA_MAJORE', label: 'RSA majoré' },
  { val: 'AAH', label: 'AAH' },
  { val: 'POLE_EMPLOI', label: 'Pôle emploi' },
  { val: 'GARANTIE_JEUNE', label: 'Garantie jeune' },
  { val: 'FORMATION_TRAVAIL', label: 'Formation / travail' },
  { val: 'RETRAITE', label: 'Retraite' },
]

// ── Types locaux ─────────────────────────────────────────────
type PersonResult = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
}

type PersonneDraft = {
  tempId: string
  person_id: string
  label: string
  sexe: string
  tranche_age: string
  origine: string
  ressources: string[]
}

// ── Composants utilitaires ───────────────────────────────────
function ToggleBtn({
  active, onClick, children, className = '',
}: {
  active: boolean; onClick: () => void; children: React.ReactNode; className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border font-semibold text-[12px] transition-colors cursor-pointer ${className}`}
      style={{
        borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
        background: active ? 'var(--color-primary-soft)' : 'var(--color-surface)',
        color: active ? 'var(--color-primary)' : 'var(--color-text)',
      }}
    >
      {children}
    </button>
  )
}

function personLabel(p: PersonResult): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function initials(label: string): string {
  return label.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

// ── Carte démographique d'une personne du suivi ──────────────
function PersonneCard({
  personne,
  onChange,
  onRemove,
}: {
  personne: PersonneDraft
  onChange: (updates: Partial<PersonneDraft>) => void
  onRemove: () => void
}) {
  const toggleRessource = (val: string) =>
    onChange({
      ressources: personne.ressources.includes(val)
        ? personne.ressources.filter(r => r !== val)
        : [...personne.ressources, val],
    })

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[12px] shrink-0">
            {initials(personne.label)}
          </div>
          <span className="text-[14px] font-semibold text-(--color-text)">{personne.label}</span>
        </div>
        <button type="button" onClick={onRemove} className="w-7 h-7 rounded-lg flex items-center justify-center text-(--color-text-faint) hover:text-(--color-text) hover:bg-(--color-surface-alt) cursor-pointer transition-colors">
          <X size={14} />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <Label className="mb-1.5 block text-[11px]">Sexe</Label>
          <div className="flex gap-2">
            {SEXE_OPTIONS.map(o => (
              <ToggleBtn key={o.val} active={personne.sexe === o.val} onClick={() => onChange({ sexe: personne.sexe === o.val ? '' : o.val })} className="flex-1 h-9">
                {o.label}
              </ToggleBtn>
            ))}
            <ToggleBtn active={personne.sexe === ''} onClick={() => onChange({ sexe: '' })} className="flex-1 h-9">?</ToggleBtn>
          </div>
        </div>

        <div>
          <Label className="mb-1.5 block text-[11px]">Tranche d&apos;âge</Label>
          <div className="flex flex-wrap gap-2">
            {AGE_OPTIONS.map(o => (
              <ToggleBtn key={o.val} active={personne.tranche_age === o.val} onClick={() => onChange({ tranche_age: personne.tranche_age === o.val ? '' : o.val })} className="h-9 px-3">
                {o.label}
              </ToggleBtn>
            ))}
          </div>
        </div>

        <div>
          <Label className="mb-1.5 block text-[11px]">Origine</Label>
          <div className="flex flex-wrap gap-2">
            {ORIGINE_OPTIONS.map(o => (
              <ToggleBtn key={o.val} active={personne.origine === o.val} onClick={() => onChange({ origine: personne.origine === o.val ? '' : o.val })} className="h-9 px-3">
                {o.label}
              </ToggleBtn>
            ))}
          </div>
        </div>

        <div>
          <Label className="mb-1.5 block text-[11px]">Ressources</Label>
          <div className="flex flex-wrap gap-2">
            {RESSOURCE_OPTIONS.map(o => (
              <ToggleBtn key={o.val} active={personne.ressources.includes(o.val)} onClick={() => toggleRessource(o.val)} className="h-9 px-3">
                {o.label}
              </ToggleBtn>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}

// ── Page principale ──────────────────────────────────────────
export default function NouveauSuiviPage() {
  const router = useRouter()

  const [dateDebut, setDateDebut] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [personnes, setPersonnes] = useState<PersonneDraft[]>([])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PersonResult[]>([])
  const [searching, setSearching] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const alreadyAdded = useMemo(() => new Set(personnes.map(p => p.person_id)), [personnes])

  const handleSearch = async (q: string) => {
    setQuery(q)
    if (q.trim().length < 2) { setResults([]); return }
    setSearching(true)
    try {
      const res = await fetch(`/api/persons/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults(Array.isArray(data) ? data : [])
    } finally {
      setSearching(false)
    }
  }

  const addPerson = (p: PersonResult) => {
    if (alreadyAdded.has(p.id)) return
    setPersonnes(prev => [...prev, {
      tempId: Math.random().toString(),
      person_id: p.id,
      label: personLabel(p),
      sexe: '', tranche_age: '', origine: '', ressources: [],
    }])
    setQuery('')
    setResults([])
  }

  const updatePersonne = (tempId: string, updates: Partial<PersonneDraft>) => {
    setPersonnes(prev => prev.map(p => p.tempId === tempId ? { ...p, ...updates } : p))
  }

  const removePersonne = (tempId: string) => {
    setPersonnes(prev => prev.filter(p => p.tempId !== tempId))
  }

  const handleSubmit = async () => {
    if (personnes.length === 0) { setError('Ajoutez au moins une personne.'); return }
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/suivis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date_debut: new Date(dateDebut).toISOString(),
          notes: notes || undefined,
          personnes: personnes.map(p => ({
            person_id: p.person_id,
            sexe: p.sexe || undefined,
            tranche_age: p.tranche_age || undefined,
            origine: p.origine || undefined,
            ressources: p.ressources.length > 0 ? p.ressources : undefined,
          })),
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Erreur lors de la création.')
        return
      }
      const suivi = await res.json()
      router.push(`/suivis/${suivi.id}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-(--color-surface) border-b border-(--color-border) px-4 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/suivis" className="w-9 h-9 rounded-xl bg-(--color-surface-alt) flex items-center justify-center text-(--color-text) hover:bg-(--color-border) transition-colors">
            <ChevronLeft size={20} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-(--color-text-muted) font-medium">Suivis maraude</p>
            <p className="text-[17px] font-bold text-(--color-text)">Nouveau suivi</p>
          </div>
          <Button size="sm" icon={<Check size={14} strokeWidth={2.5} />} onClick={handleSubmit} disabled={saving || personnes.length === 0}>
            {saving ? 'Création…' : 'Créer'}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 pb-10">
        {error && (
          <div className="px-4 py-3 rounded-xl bg-(--color-warning-soft) text-(--color-warning) text-[13px] font-semibold">
            {error}
          </div>
        )}

        {/* Date de début */}
        <div>
          <Label className="mb-1.5 block">Date de début</Label>
          <input
            type="date"
            value={dateDebut}
            onChange={e => setDateDebut(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[15px] font-semibold outline-none focus:border-(--color-primary) transition-colors"
          />
        </div>

        {/* Personnes */}
        <div className="space-y-3">
          <Label>Personnes concernées</Label>

          {/* Recherche */}
          <div className="relative">
            <Input
              value={query}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Rechercher une personne (alias, nom…)"
              icon={<Search size={18} />}
            />
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg overflow-hidden">
                {results.filter(r => !alreadyAdded.has(r.id)).map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => addPerson(r)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-(--color-surface-alt) transition-colors cursor-pointer text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[12px] shrink-0">
                      {initials(personLabel(r))}
                    </div>
                    <span className="text-[14px] font-semibold text-(--color-text)">{personLabel(r)}</span>
                  </button>
                ))}
                {results.every(r => alreadyAdded.has(r.id)) && (
                  <p className="px-4 py-3 text-[13px] text-(--color-text-muted)">Déjà ajoutée(s)</p>
                )}
              </div>
            )}
            {searching && (
              <p className="absolute top-full left-0 mt-1 text-[12px] text-(--color-text-muted) px-1">Recherche…</p>
            )}
          </div>

          {/* Liste des personnes */}
          {personnes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 rounded-xl border-2 border-dashed border-(--color-border) text-(--color-text-muted)">
              <Plus size={24} className="mb-2 text-(--color-text-faint)" />
              <p className="text-[14px] font-semibold text-(--color-text)">Aucune personne ajoutée</p>
              <p className="text-[12px]">Recherche une personne existante</p>
            </div>
          )}

          {personnes.map(p => (
            <PersonneCard
              key={p.tempId}
              personne={p}
              onChange={updates => updatePersonne(p.tempId, updates)}
              onRemove={() => removePersonne(p.tempId)}
            />
          ))}
        </div>

        {/* Notes */}
        <div>
          <Label className="mb-1.5 block">Note (optionnelle)</Label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            placeholder="Contexte d'ouverture du suivi…"
            className="w-full px-4 py-3 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors placeholder:text-(--color-text-faint)"
          />
        </div>
      </div>
    </div>
  )
}
