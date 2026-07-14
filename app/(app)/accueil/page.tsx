'use client'
import { useState, useMemo, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  Clock, Check, User, MoreVertical, X,
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass, UserPlus, Plus, Search,
  MapPin, Users, ArrowRight, UserCheck,
  Coffee, BedDouble, Sparkles, RefreshCw, Stethoscope, Phone, Home,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/Button'

const ICON_MAP: Record<string, React.ElementType> = {
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass, UserPlus,
  Coffee, BedDouble, Sparkles, RefreshCw, Stethoscope, Phone, Home,
}

type Prestation = { id: string; label: string; icon: string }

type ApiPerson = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
}

type RawVisit = {
  id: number
  visit_date: string
  persons: { person: ApiPerson }[]
  prestations: { id: string; label: string }[]
  staff_member: string
  notes: string | null
}

type MaraudeItem = {
  id: string
  date: string
  zone: { id: string; label: string } | null
  _count: { rencontres: number; suivis: number }
}

type PersonneItem = { id: string; label: string }

type VenueItem = {
  id: number
  heure: string
  personnes: PersonneItem[]
  motif: string[]
  notes: string | null
  agent: string
  isFresh?: boolean
}

type SelectedPerson =
  | { kind: 'existing'; person: ApiPerson }
  | { kind: 'new'; alias: string }

function getWeekStart(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

function computeWeekStats(rawVisits: RawVisit[], maraudes: MaraudeItem[]) {
  const weekStart = getWeekStart()
  const weekVisits = rawVisits.filter(v => v.visit_date?.slice(0, 10) >= weekStart)
  const weekMaraudes = maraudes.filter(m => m.date?.slice(0, 10) >= weekStart)
  const weekRencontres = weekMaraudes.reduce((sum, m) => sum + m._count.rencontres, 0)
  return { venuesCentre: weekVisits.length, nbMaraudes: weekMaraudes.length, rencontres: weekRencontres }
}

function personLabel(p: ApiPerson): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function venueLabel(v: VenueItem): string {
  return v.personnes.map(p => p.label).join(' + ')
}

function computeStats(venues: VenueItem[]) {
  const total = venues.length
  const personnes = new Set(venues.flatMap(v => v.personnes.map(p => p.id))).size
  const premiers = venues.filter(v => v.motif.includes('Premier accueil')).length
  const motifsCount: Record<string, number> = {}
  venues.forEach(v => v.motif.forEach(m => { motifsCount[m] = (motifsCount[m] || 0) + 1 }))
  const top = Object.entries(motifsCount).sort((a, b) => b[1] - a[1]).slice(0, 4) as [string, number][]
  return { total, personnes, premiers, top }
}

interface FormProps {
  query: string
  setQuery: (v: string) => void
  selectedPersons: SelectedPerson[]
  addPerson: (p: SelectedPerson) => void
  removePerson: (i: number) => void
  motif: string[]
  toggleMotif: (id: string) => void
  notes: string
  setNotes: (v: string) => void
  canSubmit: boolean
  handleSubmit: () => void
  personMatches: ApiPerson[]
  saving: boolean
  objetsAccueil: Prestation[]
  onClose?: () => void
}

function PersonChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full bg-(--color-primary-soft) text-(--color-primary) text-[12px] font-semibold">
      <UserCheck size={11} strokeWidth={2.5} />
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:opacity-70 cursor-pointer transition-opacity">
        <X size={11} strokeWidth={3} />
      </button>
    </span>
  )
}

function SaisieRapideForm({
  query, setQuery, selectedPersons, addPerson, removePerson,
  motif, toggleMotif, notes, setNotes,
  canSubmit, handleSubmit, personMatches, saving, objetsAccueil, onClose,
}: FormProps) {
  const showMatches = query.trim().length > 0 && personMatches.length > 0

  return (
    <div className="bg-(--color-surface) overflow-hidden">
      <div className="px-5 py-4 border-b border-(--color-border) flex items-start justify-between">
        <div>
          <Label size="xs">Nouvelle venue</Label>
          <p className="text-[17px] font-bold text-(--color-text) mt-0.5">Saisie rapide</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-4 mt-0.5 text-(--color-text-faint) hover:text-(--color-text) transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="px-5 py-4 space-y-4">
        <div>
          <Label size="xs" className="mb-1.5 block">
            Personne{selectedPersons.length > 1 ? 's' : ''} concernée{selectedPersons.length > 1 ? 's' : ''}
          </Label>

          {selectedPersons.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {selectedPersons.map((p, i) => (
                <PersonChip
                  key={i}
                  label={p.kind === 'existing' ? personLabel(p.person) : p.alias}
                  onRemove={() => removePerson(i)}
                />
              ))}
            </div>
          )}

          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={selectedPersons.length > 0 ? 'Ajouter une personne…' : 'Nom, alias, description…'}
            icon={<Search size={15} />}
            className="h-10 text-sm pl-9"
          />

          {showMatches && (
            <div className="mt-1.5 border border-(--color-border) rounded-lg overflow-hidden">
              {personMatches.map(p => (
                <div
                  key={p.id}
                  onClick={() => {
                    addPerson({ kind: 'existing', person: p })
                    setQuery('')
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-(--color-surface-alt) border-b last:border-0 border-(--color-border) transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[11px] shrink-0">
                    {personLabel(p).split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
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
            <p className="mt-1.5 text-[12px] text-(--color-text-muted) px-1">
              Aucun résultat — sera enregistré comme nouvelle personne.
            </p>
          )}
        </div>

        <div>
          <Label size="xs" className="mb-2 block">Objet de la demande</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {objetsAccueil.map(o => {
              const Icon = ICON_MAP[o.icon]
              const on = motif.includes(o.id)
              return (
                <button
                  key={o.id}
                  onClick={() => toggleMotif(o.id)}
                  className="h-10 px-2.5 rounded-lg border text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer text-left"
                  style={{
                    borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                    background: on ? 'var(--color-primary-soft)' : 'var(--color-bg)',
                    color: on ? 'var(--color-primary)' : 'var(--color-text)',
                  }}
                >
                  {Icon && <Icon size={14} />}
                  {o.label}
                  {on && <Check size={12} className="ml-auto" strokeWidth={3} />}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <Label size="xs" className="mb-1.5 block">Note (optionnel)</Label>
          <Textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Observations, suite à donner…"
            rows={3}
            className="text-[13px] rounded-lg py-2.5"
          />
        </div>

        <Button full disabled={!canSubmit || saving} onClick={handleSubmit} icon={<Check size={15} strokeWidth={3} />}>
          {saving ? 'Enregistrement…' : 'Enregistrer la venue'}
        </Button>

        <Link
          href="/accueil/ajout"
          className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-(--color-primary) no-underline hover:underline"
        >
          <Plus size={13} />
          Formulaire complet
        </Link>
      </div>
    </div>
  )
}

export default function AccueilPage() {
  const [venues, setVenues] = useState<VenueItem[]>([])
  const [rawVisits, setRawVisits] = useState<RawVisit[]>([])
  const [maraudes, setMaraudes] = useState<MaraudeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'LM' | 'YB'>('all')
  const [order, setOrder] = useState<'desc' | 'asc'>('desc')

  const [query, setQuery] = useState('')
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([])
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [showMobileForm, setShowMobileForm] = useState(false)
  const [personMatches, setPersonMatches] = useState<ApiPerson[]>([])
  const [objetsAccueil, setObjetsAccueil] = useState<Prestation[]>([])

  useEffect(() => {
    fetch('/api/prestations?context=centre&active=true')
      .then(r => r.json())
      .then(data => setObjetsAccueil(Array.isArray(data) ? data : []))
      .catch(() => setObjetsAccueil([]))
  }, [])

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    fetch('/api/center-visits')
      .then(r => r.json())
      .then((data: RawVisit[]) => {
        if (!Array.isArray(data)) { setVenues([]); return }
        setRawVisits(data)
        const todayVisits = data.filter(v => v.visit_date?.slice(0, 10) === today)
        setVenues(todayVisits.map(v => ({
          id: v.id,
          heure: new Date(v.visit_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          personnes: v.persons.map(p => ({ id: p.person.id, label: personLabel(p.person) })),
          motif: v.prestations.map(p => p.label),
          notes: v.notes,
          agent: v.staff_member,
        })))
      })
      .catch(() => setVenues([]))
      .finally(() => setLoading(false))

    fetch('/api/maraudes')
      .then(r => r.json())
      .then(data => setMaraudes(Array.isArray(data) ? data : []))
      .catch(() => setMaraudes([]))
  }, [])

  useEffect(() => {
    if (!query.trim()) { setPersonMatches([]); return }
    const t = setTimeout(() => {
      fetch(`/api/persons/search?q=${encodeURIComponent(query)}`)
        .then(r => r.json())
        .then(data => setPersonMatches(Array.isArray(data) ? data.slice(0, 5) : []))
        .catch(() => setPersonMatches([]))
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  const addPerson = useCallback((p: SelectedPerson) => {
    setSelectedPersons(prev => {
      const id = p.kind === 'existing' ? p.person.id : null
      if (id && prev.some(x => x.kind === 'existing' && x.person.id === id)) return prev
      return [...prev, p]
    })
  }, [])

  const removePerson = useCallback((i: number) => {
    setSelectedPersons(prev => prev.filter((_, idx) => idx !== i))
  }, [])

  const stats = useMemo(() => computeStats(venues), [venues])
  const weekStats = useMemo(() => computeWeekStats(rawVisits, maraudes), [rawVisits, maraudes])
  const lastMaraude = maraudes[0] ?? null
  const filtered = venues.filter(v => filter === 'all' || v.agent === filter)
  const ordered = order === 'desc' ? [...filtered].reverse() : filtered

  const hasPersons = selectedPersons.length > 0 || query.trim().length > 0
  const canSubmit = hasPersons && motif.length > 0

  const toggleMotif = (id: string) =>
    setMotif(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id])

  const handleSubmit = useCallback(async () => {
    if (!canSubmit || saving) return
    setSaving(true)
    try {
      const motifLabels = motif.map(id => objetsAccueil.find(o => o.id === id)?.label ?? id)
      const person_ids = selectedPersons.filter(p => p.kind === 'existing').map(p => (p as { kind: 'existing'; person: ApiPerson }).person.id)
      const new_persons_existing = selectedPersons.filter(p => p.kind === 'new').map(p => ({ alias: (p as { kind: 'new'; alias: string }).alias }))
      // Unmatched query → new person
      const new_persons = query.trim() && !selectedPersons.length
        ? [{ alias: query.trim() }]
        : new_persons_existing

      const body = {
        person_ids,
        new_persons,
        prestation_ids: motif,
        staff_member: 'LM',
        notes: notes || undefined,
        visit_date: new Date().toISOString(),
      }
      const res = await fetch('/api/center-visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      const created = await res.json()
      const now = new Date()
      const heure = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const newV: VenueItem = {
        id: created.id,
        heure,
        personnes: created.persons.map((p: { person_id: string; person: ApiPerson }) => ({
          id: p.person_id,
          label: personLabel(p.person),
        })),
        motif: motifLabels,
        notes: notes || null,
        agent: 'LM',
        isFresh: true,
      }
      setVenues(v => [...v, newV])
      setQuery(''); setSelectedPersons([]); setMotif([]); setNotes('')
      setShowMobileForm(false)
      setTimeout(() => setVenues(v => v.map(x => x.id === newV.id ? { ...x, isFresh: false } : x)), 1800)
    } finally {
      setSaving(false)
    }
  }, [canSubmit, saving, motif, notes, selectedPersons, query, objetsAccueil])

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  const formProps: FormProps = {
    query, setQuery, selectedPersons, addPerson, removePerson,
    motif, toggleMotif, notes, setNotes,
    canSubmit, handleSubmit, personMatches, saving, objetsAccueil,
  }

  return (
    <>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-(--color-text) tracking-tight">Accueil au centre</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">{today} · journée en cours</p>
      </div>

      {/* Stats de la semaine */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Centre · semaine</p>
          <p className="text-[26px] font-bold text-(--color-text) tabular-nums leading-none">{weekStats.venuesCentre}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">venues</p>
        </div>
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Maraudes · semaine</p>
          <p className="text-[26px] font-bold text-(--color-primary) tabular-nums leading-none">{weekStats.nbMaraudes}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">sorties</p>
        </div>
        <div className="bg-(--color-surface) rounded-xl border border-(--color-border) px-4 py-3">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-1">Rencontres · semaine</p>
          <p className="text-[26px] font-bold text-(--color-primary) tabular-nums leading-none">{weekStats.rencontres}</p>
          <p className="text-[11px] text-(--color-text-muted) mt-1">personnes</p>
        </div>
      </div>

      <div className="mb-6 bg-(--color-surface) rounded-xl border border-(--color-border) px-5 py-4">
        <div className="md:hidden">
          <div className="grid grid-cols-3 text-center gap-2">
            <div>
              <b className="block text-[22px] font-bold text-(--color-text) tabular-nums">{stats.total}</b>
              <span className="text-[11px] text-(--color-text-muted)">venues</span>
            </div>
            <div>
              <b className="block text-[22px] font-bold text-(--color-text) tabular-nums">{stats.personnes}</b>
              <span className="text-[11px] text-(--color-text-muted)">personnes</span>
            </div>
            <div>
              <b className="block text-[22px] font-bold text-(--color-warning) tabular-nums">{stats.premiers}</b>
              <span className="text-[11px] text-(--color-text-muted)">premier·e</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-(--color-border)">
            {stats.top.map(([m, n]) => (
              <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text)">
                {m} <span className="text-(--color-text-muted) tabular-nums">·{n}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm flex-wrap">
          <div>
            <b className="text-[22px] font-bold text-(--color-text) tabular-nums">{stats.total}</b>
            <span className="text-(--color-text-muted) ml-1.5">venues</span>
          </div>
          <div className="w-px h-5 bg-(--color-border)" />
          <div>
            <b className="text-[22px] font-bold text-(--color-text) tabular-nums">{stats.personnes}</b>
            <span className="text-(--color-text-muted) ml-1.5">personnes uniques</span>
          </div>
          <div className="w-px h-5 bg-(--color-border)" />
          <div>
            <b className="text-[22px] font-bold text-(--color-warning) tabular-nums">{stats.premiers}</b>
            <span className="text-(--color-text-muted) ml-1.5">premier·e accueil</span>
          </div>
          {stats.top.length > 0 && (
            <>
              <div className="w-px h-5 bg-(--color-border)" />
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Motifs</span>
                {stats.top.map(([m, n]) => (
                  <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text)">
                    {m} <span className="text-(--color-text-muted) tabular-nums">·{n}</span>
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="md:flex md:gap-4 md:items-start">
        <div className="md:flex-1 md:min-w-0 bg-(--color-surface) rounded-xl border border-(--color-border) overflow-hidden">
          <div className="h-12 px-4 md:px-5 flex items-center gap-2 md:gap-3 border-b border-(--color-border) overflow-x-auto">
            <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide shrink-0">
              {filtered.length} venues
            </span>
            <div className="flex-1" />
            <span className="text-xs text-(--color-text-muted) shrink-0 hidden md:inline">Agent :</span>
            <div className="flex bg-(--color-surface-alt) rounded-lg p-0.5 shrink-0">
              {(['all', 'LM', 'YB'] as const).map(k => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    filter === k
                      ? 'bg-(--color-surface) text-(--color-text) shadow-sm'
                      : 'text-(--color-text-muted) hover:text-(--color-text)'
                  }`}
                >
                  {k === 'all' ? 'Tous' : k === 'LM' ? 'Léna' : 'Yann'}
                </button>
              ))}
            </div>
            <button
              onClick={() => setOrder(o => o === 'desc' ? 'asc' : 'desc')}
              className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-(--color-border) bg-(--color-surface) text-xs font-semibold text-(--color-text) hover:bg-(--color-surface-alt) transition-colors cursor-pointer"
            >
              <Clock size={12} />
              <span className="hidden md:inline">{order === 'desc' ? 'Récent → ancien' : 'Ancien → récent'}</span>
            </button>
          </div>

          <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-2.5 border-b border-(--color-border) text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
            <div>Heure</div>
            <div>Personne(s)</div>
            <div>Motif &amp; note</div>
            <div>Agent</div>
            <div />
          </div>

          {loading ? (
            <div className="space-y-2 p-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 rounded-xl bg-(--color-surface-alt) animate-pulse" />
              ))}
            </div>
          ) : ordered.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-(--color-text-muted)">
              Aucune venue aujourd&apos;hui
            </div>
          ) : ordered.map(v => (
            <div
              key={v.id}
              className="border-b border-(--color-border) transition-colors"
              style={{ background: v.isFresh ? 'var(--color-success-soft)' : 'transparent' }}
            >
              {/* Mobile */}
              <div className="md:hidden px-4 py-3 flex gap-3">
                <div className="font-mono text-[12px] font-semibold text-(--color-text-muted) tabular-nums w-10 shrink-0 pt-0.5">
                  {v.heure}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[14px] font-semibold text-(--color-text) truncate">{venueLabel(v)}</span>
                    <div
                      className="ml-auto w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{
                        background: v.agent === 'LM' ? 'var(--color-primary-soft)' : 'var(--color-success-soft)',
                        color: v.agent === 'LM' ? 'var(--color-primary)' : 'var(--color-success)',
                      }}
                    >
                      {v.agent}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {v.motif.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[11px] font-semibold text-(--color-text) border border-(--color-border)">{m}</span>
                    ))}
                  </div>
                  {v.notes && (
                    <p className="mt-1 text-[12px] text-(--color-text-muted) italic">« {v.notes} »</p>
                  )}
                  {v.personnes.length === 1 && (
                    <Link href={`/personnes/${v.personnes[0].id}`} className="text-[12px] text-(--color-primary) font-medium mt-1 flex items-center gap-1 no-underline hover:underline">
                      <User size={11} />Voir fiche
                    </Link>
                  )}
                  {v.personnes.length > 1 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {v.personnes.map(p => (
                        <Link key={p.id} href={`/personnes/${p.id}`} className="text-[12px] text-(--color-primary) font-medium flex items-center gap-0.5 no-underline hover:underline">
                          <User size={10} />{p.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop */}
              <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-3.5 items-start">
                <div className="font-mono text-[13px] font-semibold text-(--color-text) tabular-nums">{v.heure}</div>
                <div>
                  <div className="text-[14px] font-semibold text-(--color-text)">{venueLabel(v)}</div>
                  {v.personnes.length === 1 ? (
                    <Link href={`/personnes/${v.personnes[0].id}`} className="text-[12px] text-(--color-primary) font-medium mt-0.5 flex items-center gap-1 no-underline hover:underline">
                      <User size={11} />Voir fiche
                    </Link>
                  ) : (
                    <div className="flex flex-wrap gap-2 mt-0.5">
                      {v.personnes.map(p => (
                        <Link key={p.id} href={`/personnes/${p.id}`} className="text-[12px] text-(--color-primary) font-medium flex items-center gap-0.5 no-underline hover:underline">
                          <User size={10} />{p.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap gap-1">
                    {v.motif.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text) border border-(--color-border)">{m}</span>
                    ))}
                  </div>
                  {v.notes && (
                    <p className="mt-1.5 text-[12px] text-(--color-text-muted) italic pl-2 border-l-2 border-(--color-border) leading-snug">
                      « {v.notes} »
                    </p>
                  )}
                </div>
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold"
                  style={{
                    background: v.agent === 'LM' ? 'var(--color-primary-soft)' : 'var(--color-success-soft)',
                    color: v.agent === 'LM' ? 'var(--color-primary)' : 'var(--color-success)',
                  }}
                >
                  {v.agent}
                </div>
                <button className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-faint) hover:bg-(--color-surface-alt) transition-colors cursor-pointer">
                  <MoreVertical size={15} />
                </button>
              </div>
            </div>
          ))}

          {!loading && (
            <div className="py-5 text-center text-[12px] text-(--color-text-faint)">
              ↑ Début de journée
            </div>
          )}
        </div>

        <div className="hidden md:flex md:flex-col md:w-90 md:shrink-0 gap-4">
          {lastMaraude && (
            <div className="rounded-xl border border-(--color-border) overflow-hidden bg-(--color-surface)">
              <div className="px-4 py-3 border-b border-(--color-border) flex items-center justify-between">
                <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Dernière maraude</p>
                <Link href={`/maraudes/${lastMaraude.id}`} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-primary) no-underline hover:underline">
                  Voir <ArrowRight size={12} />
                </Link>
              </div>
              <div className="px-4 py-3 space-y-2">
                <p className="text-[15px] font-bold text-(--color-text)">
                  {new Date(lastMaraude.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                {lastMaraude.zone && (
                  <p className="flex items-center gap-1.5 text-[13px] text-(--color-text-muted)">
                    <MapPin size={13} className="shrink-0" />{lastMaraude.zone.label}
                  </p>
                )}
                <div className="flex items-center gap-4 pt-1">
                  <div>
                    <p className="text-[22px] font-bold text-(--color-primary) tabular-nums leading-none">{lastMaraude._count.rencontres}</p>
                    <p className="text-[11px] text-(--color-text-muted)">rencontre{lastMaraude._count.rencontres !== 1 ? 's' : ''}</p>
                  </div>
                  {lastMaraude._count.suivis > 0 && (
                    <div>
                      <p className="text-[22px] font-bold text-(--color-success) tabular-nums leading-none">{lastMaraude._count.suivis}</p>
                      <p className="text-[11px] text-(--color-text-muted)">suivi{lastMaraude._count.suivis !== 1 ? 's' : ''}</p>
                    </div>
                  )}
                  <div className="ml-auto flex items-center gap-1.5 text-[12px] font-semibold">
                    <Users size={13} className="text-(--color-text-muted)" />
                    <span className="text-(--color-text)">{lastMaraude._count.rencontres} personne{lastMaraude._count.rencontres !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-(--color-border) overflow-hidden">
            <SaisieRapideForm {...formProps} />
          </div>
        </div>
      </div>

      <button
        onClick={() => setShowMobileForm(true)}
        className="fixed bottom-6 right-5 z-50 md:hidden w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white cursor-pointer"
        style={{ background: 'var(--color-primary)' }}
        aria-label="Nouvelle venue"
      >
        <Plus size={24} />
      </button>

      {showMobileForm && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowMobileForm(false)}
          />
          <div className="relative w-full max-h-[92dvh] overflow-y-auto rounded-t-2xl border-t border-(--color-border)">
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-(--color-border)" />
            </div>
            <SaisieRapideForm {...formProps} onClose={() => setShowMobileForm(false)} />
          </div>
        </div>
      )}
    </>
  )
}
