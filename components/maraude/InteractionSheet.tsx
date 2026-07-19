'use client'
import { useState, useEffect } from 'react'
import {
  MapPin, Plus, Check, Users, UserPlus,
  Coffee, BedDouble, Sparkles, Droplets, Utensils, Shirt, Pill, Heart, Phone, Compass, FileText, Home,
} from 'lucide-react'
import type { Encounter, PersonneRencontree, ReferentielItem } from '@/lib/types'
import { Button } from '@/components/ui/Button'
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
import { useReferentiel } from '@/lib/hooks/useReferentiel'
import { ZoneCombobox, type ZoneItem } from '@/components/ui/ZoneCombobox'
import { PersonPicker, ToggleButton } from './PersonPicker'

const ICON_MAP: Record<string, React.ElementType> = {
  Coffee, BedDouble, Sparkles, Droplets, Utensils, Shirt, Pill, Heart, Phone, Compass, FileText, Home, UserPlus,
}

type Prestation = { id: string; label: string; icon: string }

type Step = 'personnes' | 'suivi' | 'presta'

function initials(alias: string) {
  return alias.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

// ─── Mapping du brouillon UI vers le payload API /api/rencontres ────────────

const ORIGINE_TO_DB: Record<string, string> = {
  FR: 'NATIONALITE_FRANCAISE',
  UE: 'UE',
  'Hors-UE': 'HORS_UE',
}

/**
 * Transforme une liste de personnes (brouillon UI) en payload d'ajout à une
 * rencontre : `person_ids` pour les personnes existantes, `new_persons` pour
 * les créations. Partagé par `saveEncounters` et l'ajout à une rencontre existante.
 */
export function buildRencontrePersonnes(personnes: PersonneRencontree[]): {
  person_ids: string[]
  new_persons: Array<Record<string, unknown>>
} {
  const person_ids: string[] = []
  const new_persons: Array<Record<string, unknown>> = []

  for (const p of personnes) {
    if (p.existingId) {
      person_ids.push(p.existingId)
    } else {
      const alias = p.alias && p.alias !== 'Inconnu·e' ? p.alias : undefined
      new_persons.push({
        alias,
        description: alias ? undefined : `Rencontré·e le ${new Date().toLocaleDateString('fr-FR')}`,
        ...(p.sexe === 'F' || p.sexe === 'H' ? { sexe: p.sexe } : {}),
        ...(p.trancheAge ? { tranche_age_id: p.trancheAge.id } : {}),
        ...(ORIGINE_TO_DB[p.origine] ? { origine: ORIGINE_TO_DB[p.origine] } : {}),
      })
    }
  }

  return { person_ids, new_persons }
}

export async function saveEncounters(maraudeId: string, encounters: Encounter[]): Promise<void> {
  for (const enc of encounters) {
    const { person_ids, new_persons } = buildRencontrePersonnes(enc.personnes)
    if (person_ids.length === 0 && new_persons.length === 0) continue

    await fetch('/api/rencontres', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        maraude_id: maraudeId,
        person_ids,
        new_persons,
        prestation_ids: enc.presta,
        observations: enc.notes || undefined,
        zone_id: enc.zone?.id || undefined,
      }),
    })
  }
}

// ─── Wizard 3 étapes ────────────────────────────────────────────────────────

export function InteractionSheet({
  open,
  onOpenChange,
  onSubmit,
  initialValues,
  isEditing = false,
  typesMaraude,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (e: Omit<Encounter, 'id'>) => void
  initialValues?: Omit<Encounter, 'id'>
  isEditing?: boolean
  typesMaraude: ReferentielItem[]
}) {
  const [step, setStep] = useState<Step>('personnes')
  const [personnes, setPersonnes] = useState<PersonneRencontree[]>([])
  const [addingPerson, setAddingPerson] = useState(true)
  const [mesureType, setMesureType] = useState('')
  const [situationFamiliale, setSituationFamiliale] = useState('')
  const [noteSuivi, setNoteSuivi] = useState('')
  const [presta, setPresta] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [zone, setZone] = useState<ZoneItem | null>(null)
  const [prestations, setPrestations] = useState<Prestation[]>([])
  const situationsFamiliales = useReferentiel<ReferentielItem>('/api/referentiels/situations-familiales')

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
        setMesureType(''); setSituationFamiliale(''); setNoteSuivi('')
        setPresta([]); setNotes(''); setZone(null)
      }, 350)
      return () => clearTimeout(t)
    }
    if (initialValues) {
      setPersonnes(initialValues.personnes.map(p => ({ ...p })))
      setAddingPerson(false)
      setMesureType(initialValues.mesureType ?? '')
      setSituationFamiliale(initialValues.situationFamiliale ?? '')
      setNoteSuivi(initialValues.noteSuivi ?? '')
      setPresta(initialValues.presta)
      setNotes(initialValues.notes ?? '')
      setZone(initialValues.zone ?? null)
      setStep('personnes')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleContinuePersonnes = () => {
    if (personnes.length >= 2) setStep('suivi')
    else setStep('presta')
  }

  const handleSubmit = () => {
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    onSubmit({
      personnes: personnes.map(p => ({ ...p })),
      hasSuivi: personnes.length >= 2,
      mesureType: mesureType || undefined,
      situationFamiliale: situationFamiliale || undefined,
      noteSuivi: noteSuivi || undefined,
      presta,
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
              <PersonPicker value={personnes} onChange={setPersonnes} onAddingChange={setAddingPerson} />

              {personnes.length >= 2 && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-(--color-primary-soft)">
                  <Users size={13} className="text-(--color-primary)" />
                  <span className="text-[12px] font-semibold text-(--color-primary)">
                    Groupe · un suivi commun sera créé
                  </span>
                </div>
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
                  {typesMaraude.map(t => (
                    <ToggleButton
                      key={t.id} value={t.label} active={mesureType === t.id}
                      onClick={() => setMesureType(mesureType === t.id ? '' : t.id)}
                      className="flex-1 h-11 text-[14px]"
                    />
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Situation familiale</Label>
                <div className="grid grid-cols-2 gap-2">
                  {situationsFamiliales.map(s => (
                    <ToggleButton
                      key={s.id} value={s.label} active={situationFamiliale === s.id}
                      onClick={() => setSituationFamiliale(situationFamiliale === s.id ? '' : s.id)}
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
                      Nouvelle personne · {personnes[0].sexe || '?'} · {personnes[0].trancheAge?.label ?? 'âge ?'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-3 py-2.5 bg-(--color-primary-soft) rounded-xl">
                    <div className="w-9 h-9 rounded-xl bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                      {initials(personnes[0].alias)}
                    </div>
                    <div className="flex-1">
                      <p className="text-[14px] font-semibold text-(--color-text)">{personnes[0].alias}</p>
                      <p className="text-[12px] text-(--color-text-muted)">{personnes[0].sexe} · {personnes[0].trancheAge?.label}</p>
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
                    {mesureType ? ` · ${typesMaraude.find(t => t.id === mesureType)?.label}` : ''}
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
                <ZoneCombobox value={zone} onChange={setZone} placeholder="Rechercher ou créer une zone…" />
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
