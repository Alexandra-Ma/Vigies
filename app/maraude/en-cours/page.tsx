'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft, MapPin, Plus, Check, ChevronDown,
  Coffee, BedDouble, Sparkles, Droplets, Utensils, Shirt, Pill, Heart, Phone, Compass, FileText, Home, UserPlus,
  Square, Users, Search, X, Pencil, Loader,
} from 'lucide-react'
import { ZONES } from '@/lib/data'
import type { Encounter } from '@/lib/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

const ICON_MAP: Record<string, React.ElementType> = {
  Coffee, BedDouble, Sparkles, Droplets, Utensils, Shirt, Pill, Heart, Phone, Compass, FileText, Home, UserPlus,
}

const MESURE_LABELS: Record<string, string> = {
  JEUNES_MARAUDE_MIXTE: 'Jeunes',
  FAMILLE_MARAUDE_MIXTE: 'Famille',
  EMR: 'EMR',
}


type Step = 'personnes' | 'suivi' | 'presta'

interface PersonneDraft {
  tempId: string
  alias: string
  sexe: string
  age: string
  origine: string
  isNew: boolean
  existingId?: string
}

type ApiPerson = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
}

type Prestation = { id: string; label: string; icon: string }

function personApiLabel(p: ApiPerson): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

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

function ToggleButton({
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

function InteractionSheet({
  open,
  onOpenChange,
  onSubmit,
  initialValues,
  isEditing = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (e: Omit<Encounter, 'id'>) => void
  initialValues?: Omit<Encounter, 'id'>
  isEditing?: boolean
}) {
  const [step, setStep] = useState<Step>('personnes')
  const [personnes, setPersonnes] = useState<PersonneDraft[]>([])
  const [addingPerson, setAddingPerson] = useState(true)
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<ApiPerson[]>([])
  const [searching, setSearching] = useState(false)
  const [quickAlias, setQuickAlias] = useState('')
  const [quickSexe, setQuickSexe] = useState('')
  const [quickAge, setQuickAge] = useState('')
  const [quickOrigine, setQuickOrigine] = useState('')
  const [mesureType, setMesureType] = useState('')
  const [situationFamiliale, setSituationFamiliale] = useState('')
  const [noteSuivi, setNoteSuivi] = useState('')
  const [presta, setPresta] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [zone, setZone] = useState(ZONES[0])
  const [prestations, setPrestations] = useState<Prestation[]>([])

  useEffect(() => {
    fetch('/api/prestations?context=maraude&active=true')
      .then(r => r.json())
      .then(data => setPrestations(Array.isArray(data) ? data : []))
      .catch(() => setPrestations([]))
  }, [])

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setStep('personnes')
        setPersonnes([]); setAddingPerson(true)
        setQuery(''); setSearchResults([]); setQuickAlias(''); setQuickSexe(''); setQuickAge(''); setQuickOrigine('')
        setMesureType(''); setSituationFamiliale(''); setNoteSuivi('')
        setPresta([]); setNotes(''); setZone(ZONES[0])
      }, 350)
      return () => clearTimeout(t)
    }
    if (initialValues) {
      setPersonnes(initialValues.personnes.map(p => ({ ...p })))
      setAddingPerson(false)
      setMesureType(initialValues.mesureType ?? '')
      setSituationFamiliale(initialValues.situationFamiliale ?? '')
      setNoteSuivi(initialValues.noteSuivi ?? '')
      setPresta(
        initialValues.presta
          .map(label => prestations.find(p => p.label === label)?.id)
          .filter(Boolean) as string[]
      )
      setNotes(initialValues.notes ?? '')
      setZone(initialValues.zone ?? ZONES[0])
      setStep('personnes')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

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
    setQuery(''); setSearchResults([]); setQuickAlias(''); setQuickSexe(''); setQuickAge(''); setQuickOrigine('')
  }

  const addFromSearch = (p: ApiPerson) => {
    const label = personApiLabel(p)
    setPersonnes(prev => [...prev, {
      tempId: Math.random().toString(),
      alias: label,
      sexe: '?',
      age: '?',
      origine: '?',
      isNew: false,
      existingId: p.id,
    }])
    resetAddForm()
    setAddingPerson(false)
  }

  const addFromQuick = () => {
    setPersonnes(prev => [...prev, {
      tempId: Math.random().toString(),
      alias: quickAlias || `Inconnu·e`,
      sexe: quickSexe || '?',
      age: quickAge || '?',
      origine: quickOrigine || '?',
      isNew: true,
    }])
    resetAddForm()
    setAddingPerson(false)
  }

  const removePerson = (tempId: string) => {
    setPersonnes(prev => {
      const next = prev.filter(p => p.tempId !== tempId)
      if (next.length === 0) setAddingPerson(true)
      return next
    })
  }

  const canAddQuick = quickAlias !== '' || quickSexe !== '' || quickAge !== ''

  const handleContinuePersonnes = () => {
    if (personnes.length >= 2) setStep('suivi')
    else setStep('presta')
  }

  const handleSubmit = () => {
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    onSubmit({
      personnes: personnes.map(p => ({
        tempId: p.tempId,
        alias: p.alias,
        sexe: p.sexe,
        age: p.age,
        origine: p.origine,
        isNew: p.isNew,
        existingId: p.existingId,
      })),
      hasSuivi: personnes.length >= 2,
      mesureType: mesureType || undefined,
      situationFamiliale: situationFamiliale || undefined,
      noteSuivi: noteSuivi || undefined,
      presta: presta.map(id => prestations.find(p => p.id === id)?.label ?? id),
      notes,
      time,
      zone,
    })
  }

  const canSubmit = personnes.length > 0 && presta.length > 0

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showClose>
        <SheetHeader>
          <SheetDescription>Nouvelle rencontre</SheetDescription>
          <SheetTitle>
            {step === 'personnes' ? 'Personnes rencontrées' :
             step === 'suivi' ? 'Suivi commun' :
             'Prestations & notes'}
          </SheetTitle>
        </SheetHeader>

        <SheetBody>

          {/* ── ÉTAPE 1 : PERSONNES ────────────────────────────────── */}
          {step === 'personnes' && (
            <>
              {personnes.length > 0 && (
                <div className="space-y-2">
                  <Label size="xs">
                    {personnes.length} personne{personnes.length > 1 ? 's' : ''} dans cette rencontre
                  </Label>
                  {personnes.map(p => (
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
                          {p.sexe} · {p.age} · {p.origine}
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

                  {personnes.length >= 2 && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-(--color-primary-soft)">
                      <Users size={13} className="text-(--color-primary)" />
                      <span className="text-[12px] font-semibold text-(--color-primary)">
                        Groupe · un suivi commun sera créé
                      </span>
                    </div>
                  )}
                </div>
              )}

              {addingPerson ? (
                <div className="space-y-3">
                  {personnes.length > 0 && (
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
                        {['0-6', '7-15', '16-24', '25-36', '37-45', '46-59', '60+'].map(a => (
                          <ToggleButton
                            key={a} value={a} active={quickAge === a}
                            onClick={() => setQuickAge(quickAge === a ? '' : a)}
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

              <Button
                size="lg" full
                onClick={handleContinuePersonnes}
                disabled={personnes.length === 0 || addingPerson}
              >
                {personnes.length >= 2 ? 'Configurer le suivi →' : 'Continuer →'}
              </Button>
            </>
          )}

          {/* ── ÉTAPE 2 : SUIVI ────────────────────────────────────── */}
          {step === 'suivi' && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {personnes.map(p => (
                  <span
                    key={p.tempId}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold"
                    style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}
                  >
                    <span className="w-4 h-4 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center text-[9px] font-bold">
                      {initials(p.alias).slice(0, 1)}
                    </span>
                    {p.alias.split(' ')[0]}
                  </span>
                ))}
              </div>

              <div>
                <Label className="mb-2 block">Type de mesure</Label>
                <div className="flex gap-2">
                  {[
                    ['JEUNES_MARAUDE_MIXTE', 'Jeunes'],
                    ['FAMILLE_MARAUDE_MIXTE', 'Famille'],
                    ['EMR', 'EMR'],
                  ].map(([val, label]) => (
                    <ToggleButton
                      key={val} value={label} active={mesureType === val}
                      onClick={() => setMesureType(mesureType === val ? '' : val)}
                      className="flex-1 h-11 text-[14px]"
                    />
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Situation familiale</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['PERSONNE_SEULE', 'Seul·e'],
                    ['FAMILLE_MONOPARENTALE', 'Monoparentale'],
                    ['COUPLE_SANS_ENFANT', 'Couple'],
                    ['COUPLE_AVEC_ENFANT', 'Couple + enfants'],
                  ].map(([val, label]) => (
                    <ToggleButton
                      key={val} value={label} active={situationFamiliale === val}
                      onClick={() => setSituationFamiliale(situationFamiliale === val ? '' : val)}
                      className="h-11 text-[13px]"
                    />
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block">Note suivi (optionnelle)</Label>
                <Textarea
                  value={noteSuivi}
                  onChange={e => setNoteSuivi(e.target.value)}
                  placeholder="Contexte, historique, observations…"
                  rows={2}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setStep('personnes')} className="flex-1">
                  ← Retour
                </Button>
                <Button size="md" onClick={() => setStep('presta')} className="flex-2">
                  Continuer →
                </Button>
              </div>
            </>
          )}

          {/* ── ÉTAPE 3 : PRESTATIONS ──────────────────────────────── */}
          {step === 'presta' && (
            <>
              {personnes.length === 1 ? (
                personnes[0].isNew ? (
                  <div className="flex items-center gap-2 px-3 py-2 bg-(--color-warning-soft) rounded-xl">
                    <UserPlus size={14} className="text-(--color-warning)" />
                    <span className="text-[12px] font-semibold text-(--color-warning)">
                      Nouvelle personne · {personnes[0].sexe || '?'} · {personnes[0].age || 'âge ?'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-3 py-2.5 bg-(--color-primary-soft) rounded-xl">
                    <div className="w-9 h-9 rounded-xl bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                      {initials(personnes[0].alias)}
                    </div>
                    <div className="flex-1">
                      <p className="text-[14px] font-semibold text-(--color-text)">{personnes[0].alias}</p>
                      <p className="text-[12px] text-(--color-text-muted)">{personnes[0].sexe} · {personnes[0].age}</p>
                    </div>
                    <button onClick={() => setStep('personnes')} className="text-[12px] font-semibold text-(--color-primary) cursor-pointer">
                      Changer
                    </button>
                  </div>
                )
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 bg-(--color-primary-soft) rounded-xl">
                  <Users size={14} className="text-(--color-primary)" />
                  <span className="text-[12px] font-semibold text-(--color-primary)">
                    {personnes.length} personnes · Suivi commun
                    {mesureType ? ` · ${MESURE_LABELS[mesureType]}` : ''}
                  </span>
                  <button onClick={() => setStep('suivi')} className="ml-auto text-[12px] font-semibold text-(--color-primary) cursor-pointer">
                    Modifier
                  </button>
                </div>
              )}

              <div>
                <Label size="xs" className="mb-2 flex items-center gap-1.5">
                  <MapPin size={12} />Zone de rencontre
                </Label>
                <div className="relative">
                  <select
                    value={zone}
                    onChange={e => setZone(e.target.value)}
                    className="w-full h-12 pl-4 pr-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[15px] font-semibold outline-none focus:border-(--color-primary) appearance-none cursor-pointer transition-colors"
                  >
                    {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                  </select>
                  <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-(--color-text-faint) pointer-events-none" />
                </div>
              </div>

              <div>
                <Label className="mb-2 block">
                  Prestations · {presta.length} sélectionnée{presta.length !== 1 ? 's' : ''}
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {prestations.map(p => {
                    const Icon = ICON_MAP[p.icon]
                    const on = presta.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        onClick={() => setPresta(prev => prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id])}
                        className="h-20 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-[11px] font-semibold relative cursor-pointer transition-colors"
                        style={{
                          borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                          background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          color: on ? 'var(--color-primary)' : 'var(--color-text)',
                        }}
                      >
                        {Icon && <Icon size={18} />}
                        <span className="text-center leading-tight px-1">{p.label}</span>
                        {on && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block">Note libre (optionnelle)</Label>
                <Textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Observations, besoins, suite à donner…"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setStep(personnes.length >= 2 ? 'suivi' : 'personnes')} className="flex-1">
                  ← Retour
                </Button>
                <Button
                  size="md"
                  icon={<Check size={16} strokeWidth={2.5} />}
                  disabled={!canSubmit}
                  onClick={handleSubmit}
                  className="flex-2"
                >
                  {isEditing ? 'Mettre à jour' : 'Enregistrer'}{personnes.length > 1 ? ` (${personnes.length})` : ''}
                </Button>
              </div>
            </>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

const AGE_TO_TRANCHE: Record<string, string> = {
  '0-6': 'AGE_0_6',
  '7-15': 'AGE_7_15',
  '16-24': 'AGE_16_24',
  '25-36': 'AGE_25_36',
  '37-45': 'AGE_37_45',
  '46-59': 'AGE_46_59',
  '60+': 'AGE_60_PLUS',
}

const ORIGINE_TO_DB: Record<string, string> = {
  FR: 'NATIONALITE_FRANCAISE',
  UE: 'UE',
  'Hors-UE': 'HORS_UE',
}

async function saveEncounters(maraudeId: string, encounters: Encounter[]): Promise<void> {
  for (const enc of encounters) {
    const person_ids: string[] = []
    const new_persons: Array<Record<string, unknown>> = []

    for (const p of enc.personnes) {
      if (p.existingId) {
        person_ids.push(p.existingId)
      } else {
        const alias = p.alias && p.alias !== 'Inconnu·e' ? p.alias : undefined
        new_persons.push({
          alias,
          description: alias ? undefined : `Rencontré·e le ${new Date().toLocaleDateString('fr-FR')}`,
          ...(p.sexe === 'F' || p.sexe === 'H' ? { sexe: p.sexe } : {}),
          ...(AGE_TO_TRANCHE[p.age] ? { tranche_age: AGE_TO_TRANCHE[p.age] } : {}),
          ...(ORIGINE_TO_DB[p.origine] ? { origine: ORIGINE_TO_DB[p.origine] } : {}),
        })
      }
    }

    if (person_ids.length === 0 && new_persons.length === 0) continue

    await fetch('/api/rencontres', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        maraude_id: maraudeId,
        person_ids,
        new_persons,
        services_provided: enc.presta,
        observations: enc.notes || undefined,
        location_specific: enc.zone || undefined,
      }),
    })
  }
}

export default function MaraudeEnCoursPage() {
  const router = useRouter()
  const elapsed = useElapsed()
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [maraudeInfo, setMaraudeInfo] = useState<{ id: string; zone: string; agents: string[] } | null>(null)
  const [terminating, setTerminating] = useState(false)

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
                          {e.mesureType ? ` ${MESURE_LABELS[e.mesureType]}` : ''}
                          {e.zone ? ` · ${e.zone}` : ''}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-[15px] font-semibold text-(--color-text)">{first.alias}</p>
                        <p className="text-[12px] text-(--color-text-muted)">
                          {e.time}
                          {first.age && first.age !== '?' ? ` · ${first.age}` : ''}
                          {first.sexe && first.sexe !== '?' ? ` · ${first.sexe}` : ''}
                          {e.zone ? ` · ${e.zone}` : ''}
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
                {e.presta.map(p => <Badge key={p}>{p}</Badge>)}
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
      />
    </div>
  )
}
