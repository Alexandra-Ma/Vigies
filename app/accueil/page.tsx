'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Clock, Check, User, MoreVertical, X,
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass, UserPlus, Plus, Search,
} from 'lucide-react'
import { VENUES_JOUR, PERSONNES, OBJETS_ACCUEIL } from '@/lib/data'
import type { Venue, Personne } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/Button'

const ICON_MAP: Record<string, React.ElementType> = {
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass, UserPlus,
}

function computeStats(venues: Venue[]) {
  const total = venues.length
  const personnes = new Set(venues.map(v => v.alias)).size
  const premiers = venues.filter(v => v.motif.includes('Premier accueil')).length
  const motifsCount: Record<string, number> = {}
  venues.forEach(v => v.motif.forEach(m => { motifsCount[m] = (motifsCount[m] || 0) + 1 }))
  const top = Object.entries(motifsCount).sort((a, b) => b[1] - a[1]).slice(0, 4) as [string, number][]
  return { total, personnes, premiers, top }
}

interface FormProps {
  query: string
  setQuery: (v: string) => void
  selected: Personne | null
  setSelected: (v: Personne | null) => void
  motif: string[]
  toggleMotif: (id: string) => void
  notes: string
  setNotes: (v: string) => void
  canSubmit: boolean
  handleSubmit: () => void
  personMatches: Personne[]
  onClose?: () => void
}

function SaisieRapideForm({
  query, setQuery, selected, setSelected,
  motif, toggleMotif, notes, setNotes,
  canSubmit, handleSubmit, personMatches, onClose,
}: FormProps) {
  return (
    <div className="bg-(--color-surface) overflow-hidden">
      <div className="px-5 py-4 border-b border-(--color-border) flex items-start justify-between">
        <div>
          <Label size="xs">Nouvelle venue</Label>
          <p className="text-[17px] font-bold text-(--color-text) mt-0.5">Saisie rapide</p>
          <p className="text-[12px] text-(--color-text-muted) mt-1">
            Raccourci :{' '}
            <kbd className="px-1.5 py-0.5 bg-(--color-surface-alt) rounded text-[11px] font-mono border border-(--color-border)">Ctrl+N</kbd>
          </p>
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
          <Input
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(null) }}
            placeholder="Nom, alias, description…"
            icon={<Search size={15} />}
            className="h-10 text-sm pl-9"
            style={{ borderColor: selected ? 'var(--color-primary)' : undefined }}
          />
          {selected && (
            <div className="mt-2 px-3 py-2 bg-(--color-primary-soft) rounded-lg flex items-center gap-2">
              <Check size={13} className="text-(--color-primary)" strokeWidth={3} />
              <span className="text-[13px] font-semibold text-(--color-text) flex-1">{selected.alias}</span>
              <button onClick={() => { setSelected(null); setQuery('') }} className="text-[12px] font-semibold text-(--color-primary) cursor-pointer">
                Changer
              </button>
            </div>
          )}
          {!selected && personMatches.length > 0 && (
            <div className="mt-1.5 border border-(--color-border) rounded-lg overflow-hidden">
              {personMatches.map(p => (
                <div
                  key={p.id}
                  onClick={() => { setSelected(p); setQuery(p.alias) }}
                  className="flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-(--color-surface-alt) border-b last:border-0 border-(--color-border) transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[11px] shrink-0">
                    {p.alias.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-(--color-text)">{p.alias}</p>
                    <p className="text-[11px] text-(--color-text-muted) truncate">{p.desc}</p>
                  </div>
                  <span className="text-[10px] text-(--color-text-faint) shrink-0">{p.lastSeen}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <Label size="xs" className="mb-2 block">Objet de la demande</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {OBJETS_ACCUEIL.map(o => {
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

        <Button full disabled={!canSubmit} onClick={handleSubmit} icon={<Check size={15} strokeWidth={3} />}>
          Enregistrer la venue
        </Button>

        <p className="text-center text-[11px] text-(--color-text-muted)">
          <kbd className="px-1 py-0.5 bg-(--color-surface-alt) rounded text-[10px] font-mono border border-(--color-border)">Entrée</kbd>{' '}
          pour valider · ajout en bas de liste
        </p>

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
  const [venues, setVenues] = useState<Venue[]>(VENUES_JOUR)
  const [filter, setFilter] = useState<'all' | 'LM' | 'YB'>('all')
  const [order, setOrder] = useState<'desc' | 'asc'>('desc')

  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Personne | null>(null)
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [showMobileForm, setShowMobileForm] = useState(false)

  const stats = useMemo(() => computeStats(venues), [venues])

  const personMatches = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return PERSONNES.filter(p =>
      p.alias.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    ).slice(0, 5)
  }, [query])

  const filtered = venues.filter(v => filter === 'all' || v.agent === filter)
  const ordered = order === 'desc' ? [...filtered].reverse() : filtered

  const canSubmit = (selected || query.trim()) && motif.length > 0

  const toggleMotif = (id: string) =>
    setMotif(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id])

  const handleSubmit = () => {
    if (!canSubmit) return
    const now = new Date()
    const heure = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const newV: Venue = {
      id: 'v' + Math.random(),
      heure,
      alias: selected ? selected.alias : query,
      personId: selected ? selected.id : null,
      motif: motif.map(id => OBJETS_ACCUEIL.find(o => o.id === id)!.label),
      notes,
      agent: 'LM',
      isFresh: true,
    }
    setVenues(v => [...v, newV])
    setQuery(''); setSelected(null); setMotif([]); setNotes('')
    setShowMobileForm(false)
    setTimeout(() => setVenues(v => v.map(x => x.id === newV.id ? { ...x, isFresh: false } : x)), 1800)
  }

  const formProps: FormProps = {
    query, setQuery, selected, setSelected,
    motif, toggleMotif, notes, setNotes,
    canSubmit: !!canSubmit, handleSubmit, personMatches,
  }

  return (
    <>
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-(--color-text) tracking-tight">Accueil au centre</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Lundi 6 mai · journée en cours</p>
      </div>

      {/* Cartouche statistiques */}
      <div className="mb-6 bg-(--color-surface) rounded-xl border border-(--color-border) px-5 py-4">
        {/* Mobile */}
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
        {/* Desktop */}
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
          <div className="w-px h-5 bg-(--color-border)" />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Motifs</span>
            {stats.top.map(([m, n]) => (
              <span key={m} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text)">
                {m} <span className="text-(--color-text-muted) tabular-nums">·{n}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="md:flex md:gap-4 md:items-start">
        {/* LIST — bloc pleine largeur sur mobile, flex-1 sur desktop */}
        <div className="md:flex-1 md:min-w-0 bg-(--color-surface) rounded-xl border border-(--color-border) overflow-hidden">
          {/* Toolbar */}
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

          {/* Table header — desktop uniquement */}
          <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-2.5 border-b border-(--color-border) text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
            <div>Heure</div>
            <div>Personne</div>
            <div>Motif &amp; note</div>
            <div>Agent</div>
            <div />
          </div>

          {ordered.map(v => (
            <div
              key={v.id}
              className="border-b border-(--color-border) transition-colors"
              style={{ background: v.isFresh ? 'var(--color-success-soft)' : 'transparent' }}
            >
              {/* Carte mobile */}
              <div className="md:hidden px-4 py-3 flex gap-3">
                <div className="font-mono text-[12px] font-semibold text-(--color-text-muted) tabular-nums w-10 shrink-0 pt-0.5">
                  {v.heure}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14px] font-semibold text-(--color-text) truncate">{v.alias}</span>
                    {!v.personId && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-(--color-warning-soft) text-(--color-warning) font-bold tracking-wide shrink-0">NOUV.</span>
                    )}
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
                  {v.personId && (
                    <Link href={`/personnes/${v.personId}`} className="text-[12px] text-(--color-primary) font-medium mt-1 flex items-center gap-1 no-underline hover:underline">
                      <User size={11} />Voir fiche
                    </Link>
                  )}
                </div>
              </div>

              {/* Ligne tableau desktop */}
              <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-3.5 items-start">
                <div className="font-mono text-[13px] font-semibold text-(--color-text) tabular-nums">{v.heure}</div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[14px] font-semibold text-(--color-text)">{v.alias}</span>
                    {!v.id && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-(--color-warning-soft) text-(--color-warning) font-bold tracking-wide">NOUV.</span>
                    )}
                  </div>
                  {v.personId && (
                    <Link href={`/personnes/${v.personId}`} className="text-[12px] text-(--color-primary) font-medium mt-0.5 flex items-center gap-1 no-underline hover:underline">
                      <User size={11} />Voir fiche
                    </Link>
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

          <div className="py-5 text-center text-[12px] text-(--color-text-faint)">
            ↑ Début de journée · 08:42
          </div>
        </div>

        {/* FORM — desktop uniquement */}
        <div className="hidden md:block md:w-90 md:shrink-0 rounded-xl border border-(--color-border) overflow-hidden">
          <SaisieRapideForm {...formProps} />
        </div>
      </div>

      {/* FAB — mobile uniquement */}
      <button
        onClick={() => setShowMobileForm(true)}
        className="fixed bottom-6 right-5 z-50 md:hidden w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white cursor-pointer"
        style={{ background: 'var(--color-primary)' }}
        aria-label="Nouvelle venue"
      >
        <Plus size={24} />
      </button>

      {/* Bottom sheet — mobile uniquement */}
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
