'use client'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft, MapPin, Plus, Check, ChevronDown,
  Coffee, BedDouble, Sparkles, Droplets, Utensils, Shirt, Pill, Heart, Phone, Compass, FileText, Home, UserPlus,
  Square, Users, Search,
} from 'lucide-react'
import { PERSONNES, PRESTATIONS, ZONES } from '@/lib/data'
import type { Personne, Encounter } from '@/lib/types'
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

function InteractionSheet({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (e: Omit<Encounter, 'id'>) => void
}) {
  const [step, setStep] = useState<'search' | 'presta'>('search')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Personne | null>(null)
  const [quickAlias, setQuickAlias] = useState('')
  const [quickSexe, setQuickSexe] = useState('')
  const [quickAge, setQuickAge] = useState('')
  const [presta, setPresta] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [zone, setZone] = useState(ZONES[0])

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setStep('search'); setQuery(''); setSelected(null)
        setQuickAlias(''); setQuickSexe(''); setQuickAge('')
        setPresta([]); setNotes(''); setZone(ZONES[0])
      }, 350)
      return () => clearTimeout(t)
    }
  }, [open])

  const matches = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return PERSONNES.filter(p => p.alias.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)).slice(0, 4)
  }, [query])

  const togglePresta = (id: string) =>
    setPresta(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const canSubmit = (selected || quickAlias !== '') && presta.length > 0

  const handleSubmit = () => {
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    onSubmit({
      alias: selected ? selected.alias : (quickAlias || `Inconnu·e #${Math.floor(Math.random() * 99)}`),
      age: selected ? selected.age : quickAge,
      sexe: selected ? selected.sexe : quickSexe,
      isNew: !selected,
      presta: presta.map(id => PRESTATIONS.find(p => p.id === id)!.label),
      notes,
      time,
      zone,
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showClose>
        <SheetHeader>
          <SheetDescription>Nouvelle rencontre</SheetDescription>
          <SheetTitle>
            {step === 'search' ? 'Personne rencontrée ?' : 'Prestations & notes'}
          </SheetTitle>
        </SheetHeader>

        <SheetBody>
          {step === 'search' && (
            <>
              <Input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Alias, description, surnom…"
                icon={<Search size={18} />}
              />

              {matches.length > 0 && (
                <div className="space-y-2">
                  {matches.map(p => (
                    <Card key={p.id} onClick={() => { setSelected(p); setStep('presta') }} padding="sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                          {p.alias.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <p className="text-[15px] font-semibold text-(--color-text)">{p.alias}</p>
                          <p className="text-[12px] text-(--color-text-muted)">{p.desc}</p>
                        </div>
                        <span className="text-[11px] text-(--color-text-faint)">{p.lastSeen}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <Label size="xs">Identité rapide (nouvelle personne)</Label>
                <Input
                  value={quickAlias}
                  onChange={e => setQuickAlias(e.target.value)}
                  placeholder="Alias / surnom (optionnel)"
                />
                <div>
                  <Label className="mb-1.5 block">Sexe perçu</Label>
                  <div className="flex gap-2">
                    {['F', 'H', 'Autre', '?'].map(s => (
                      <button
                        key={s}
                        onClick={() => setQuickSexe(s)}
                        className="flex-1 h-11 rounded-xl border font-semibold text-[14px] transition-colors cursor-pointer"
                        style={{
                          borderColor: quickSexe === s ? 'var(--color-primary)' : 'var(--color-border)',
                          background: quickSexe === s ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          color: quickSexe === s ? 'var(--color-primary)' : 'var(--color-text)',
                        }}
                      >{s}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Tranche d&apos;âge</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['0-6', '7-15', '16-24', '25-39', '40-59', '60+'].map(a => (
                      <button
                        key={a}
                        onClick={() => setQuickAge(a)}
                        className="h-11 rounded-xl border font-semibold text-[14px] transition-colors cursor-pointer tabular-nums"
                        style={{
                          borderColor: quickAge === a ? 'var(--color-primary)' : 'var(--color-border)',
                          background: quickAge === a ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                          color: quickAge === a ? 'var(--color-primary)' : 'var(--color-text)',
                        }}
                      >{a}</button>
                    ))}
                  </div>
                </div>
              </div>

              <Button size="lg" full onClick={() => setStep('presta')}>
                Continuer →
              </Button>
            </>
          )}

          {step === 'presta' && (
            <>
              {selected ? (
                <div className="flex items-center gap-3 px-3 py-2.5 bg-(--color-primary-soft) rounded-xl">
                  <div className="w-9 h-9 rounded-xl bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                    {selected.alias.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-(--color-text)">{selected.alias}</p>
                    <p className="text-[12px] text-(--color-text-muted) truncate">{selected.desc}</p>
                  </div>
                  <button onClick={() => { setSelected(null); setStep('search') }} className="text-[12px] font-semibold text-(--color-primary) cursor-pointer">
                    Changer
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 bg-(--color-warning-soft) rounded-xl">
                  <UserPlus size={14} className="text-(--color-warning)" />
                  <span className="text-[12px] font-semibold text-(--color-warning)">
                    Nouvelle personne · {quickSexe || '?'} · {quickAge || 'âge ?'}
                  </span>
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
                  {PRESTATIONS.map(p => {
                    const Icon = ICON_MAP[p.icon]
                    const on = presta.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        onClick={() => togglePresta(p.id)}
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
                <Button variant="secondary" onClick={() => setStep('search')} className="flex-1">
                  ← Retour
                </Button>
                <Button
                  size="md"
                  icon={<Check size={16} strokeWidth={2.5} />}
                  disabled={!canSubmit}
                  onClick={handleSubmit}
                  className="flex-[2]"
                >
                  Enregistrer
                </Button>
              </div>
            </>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

export default function MaraudeEnCoursPage() {
  const router = useRouter()
  const elapsed = useElapsed()
  const [encounters, setEncounters] = useState<Encounter[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleAddEncounter = (e: Omit<Encounter, 'id'>) => {
    setEncounters(prev => [{ ...e, id: Math.random().toString() }, ...prev])
    setSheetOpen(false)
  }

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
              <MapPin size={11} />Perpignan Est · en cours
            </div>
            <div className="flex items-baseline gap-4 mt-0.5">
              <span className="text-[22px] font-bold text-(--color-text) tabular-nums font-mono tracking-tight">{elapsed}</span>
              <span className="text-[13px] text-(--color-text-muted) font-semibold">
                <span className="text-(--color-primary) text-[17px] font-bold">{encounters.length}</span> rencontres
              </span>
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            icon={<Square size={13} fill="currentColor" />}
            onClick={() => router.push('/')}
          >
            Terminer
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

        {encounters.map(e => (
          <Card key={e.id} padding="md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[13px] shrink-0"
                  style={{
                    background: e.isNew ? 'var(--color-warning-soft)' : 'var(--color-primary-soft)',
                    color: e.isNew ? 'var(--color-warning)' : 'var(--color-primary)',
                  }}
                >
                  {e.alias.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-(--color-text)">{e.alias}</p>
                  <p className="text-[12px] text-(--color-text-muted)">
                    {e.time}{e.age ? ` · ${e.age}` : ''}{e.sexe ? ` · ${e.sexe}` : ''}{e.zone ? ` · ${e.zone}` : ''}{e.isNew ? ' · NOUVEAU' : ''}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-(--color-success) flex items-center gap-1">
                <Check size={12} />Local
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
          </Card>
        ))}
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
        onOpenChange={setSheetOpen}
        onSubmit={handleAddEncounter}
      />
    </div>
  )
}
