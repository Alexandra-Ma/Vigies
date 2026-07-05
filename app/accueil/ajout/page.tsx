'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronLeft, Search, Check, UserPlus, X, UserCheck,
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass,
  Coffee, BedDouble, Sparkles, RefreshCw, Stethoscope, Phone, Home,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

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

const ORIGINE_OPTIONS = [
  { value: 'NATIONALITE_FRANCAISE', label: 'Française' },
  { value: 'UE', label: 'UE' },
  { value: 'HORS_UE', label: 'Hors UE' },
  { value: 'ORIGINE_DEPARTEMENT', label: 'Département' },
  { value: 'AUTRE_DEPARTEMENT', label: 'Autre dépt.' },
]

type SelectedPerson =
  | { kind: 'existing'; person: ApiPerson }
  | { kind: 'new'; alias: string; description: string; sexe: string; origine: string }

function personLabel(p: ApiPerson): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function selectedPersonLabel(p: SelectedPerson): string {
  if (p.kind === 'existing') return personLabel(p.person)
  return p.alias || p.description || 'Nouvelle personne'
}

export default function AjoutVenuePage() {
  const router = useRouter()

  // Multi-person state
  const [selectedPersons, setSelectedPersons] = useState<SelectedPerson[]>([])

  // Current person being composed (search or new)
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<ApiPerson[]>([])
  const [quickAlias, setQuickAlias] = useState('')
  const [quickSexe, setQuickSexe] = useState('')
  const [quickAge, setQuickAge] = useState('')
  const [quickOrigine, setQuickOrigine] = useState('')
  const [quickDesc, setQuickDesc] = useState('')

  // Venue fields
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [objetsAccueil, setObjetsAccueil] = useState<Prestation[]>([])

  useEffect(() => {
    fetch('/api/prestations?context=centre&active=true')
      .then(r => r.json())
      .then(data => setObjetsAccueil(Array.isArray(data) ? data : []))
      .catch(() => setObjetsAccueil([]))
  }, [])

  useEffect(() => {
    if (!query.trim()) { setMatches([]); return }
    const t = setTimeout(() => {
      fetch(`/api/persons/search?q=${encodeURIComponent(query)}`)
        .then(r => r.json())
        .then(data => setMatches(Array.isArray(data) ? data.slice(0, 5) : []))
        .catch(() => setMatches([]))
    }, 250)
    return () => clearTimeout(t)
  }, [query])

  const addExistingPerson = (p: ApiPerson) => {
    setSelectedPersons(prev => {
      if (prev.some(x => x.kind === 'existing' && x.person.id === p.id)) return prev
      return [...prev, { kind: 'existing', person: p }]
    })
    setQuery(''); setMatches([])
  }

  const addNewPerson = () => {
    if (!quickAlias && !quickDesc) return
    setSelectedPersons(prev => [...prev, { kind: 'new', alias: quickAlias, description: quickDesc, sexe: quickSexe, origine: quickOrigine }])
    setQuickAlias(''); setQuickDesc(''); setQuickSexe(''); setQuickAge(''); setQuickOrigine('')
  }

  const removePerson = (i: number) => setSelectedPersons(prev => prev.filter((_, idx) => idx !== i))

  const toggleMotif = (id: string) =>
    setMotif(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id])

  const hasCurrentInput = !!(query.trim() || quickAlias || quickDesc)
  const canSubmit = (selectedPersons.length > 0 || hasCurrentInput) && motif.length > 0

  const handleSubmit = async () => {
    if (!canSubmit || saving) return
    setSaving(true)
    try {
      const motifLabels = motif.map(id => objetsAccueil.find(o => o.id === id)?.label ?? id)

      // Build persons list: committed + any in-progress input
      const allPersons = [...selectedPersons]
      if (query.trim() && !allPersons.some(p => p.kind === 'existing')) {
        allPersons.push({ kind: 'new', alias: query.trim(), description: '', sexe: '', origine: '' })
      } else if ((quickAlias || quickDesc) && allPersons.length === 0) {
        allPersons.push({ kind: 'new', alias: quickAlias, description: quickDesc, sexe: quickSexe, origine: quickOrigine })
      }

      const person_ids = allPersons.filter(p => p.kind === 'existing').map(p => (p as { kind: 'existing'; person: ApiPerson }).person.id)
      const new_persons = allPersons.filter(p => p.kind === 'new').map(p => {
        const np = p as { kind: 'new'; alias: string; description: string; sexe: string; origine: string }
        const obj: Record<string, string> = {}
        if (np.alias) obj.alias = np.alias
        if (np.description) obj.description = np.description
        if (np.sexe === 'F' || np.sexe === 'H') obj.sexe = np.sexe
        if (np.origine) obj.origine = np.origine
        if (!obj.alias && !obj.description) obj.description = `Passage centre — ${new Date().toLocaleDateString('fr-FR')}`
        return obj
      })

      const res = await fetch('/api/center-visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          person_ids,
          new_persons,
          request_object: motifLabels[0] ?? 'Accueil',
          items_delivered: motifLabels,
          staff_member: 'LM',
          notes: notes || undefined,
          visit_date: new Date().toISOString(),
        }),
      })
      if (!res.ok) throw new Error()
      setSubmitted(true)
      setTimeout(() => router.push('/accueil'), 1200)
    } catch {
      setSaving(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="w-16 h-16 rounded-full bg-(--color-success-soft) flex items-center justify-center">
          <Check size={32} className="text-(--color-success)" strokeWidth={2.5} />
        </div>
        <p className="text-xl font-bold text-(--color-text)">Venue enregistrée</p>
        <p className="text-sm text-(--color-text-muted)">Redirection vers la liste…</p>
      </div>
    )
  }

  return (
    <>
      <Link href="/accueil" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Retour à la liste
      </Link>

      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Nouvelle venue</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Enregistrement d&apos;un passage au centre</p>
      </div>

      <div className="space-y-6">
        {/* Persons section */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
            Personne(s) concernée(s)
          </h2>

          {/* Chips for committed persons */}
          {selectedPersons.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedPersons.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-(--color-primary-soft) text-(--color-primary) text-[13px] font-semibold">
                  <UserCheck size={13} strokeWidth={2.5} />
                  {selectedPersonLabel(p)}
                  <button onClick={() => removePerson(i)} className="ml-0.5 hover:opacity-70 cursor-pointer transition-opacity p-0.5">
                    <X size={12} strokeWidth={3} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Divider when adding more */}
          {selectedPersons.length > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-(--color-border)" />
              <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Ajouter une personne</span>
              <div className="flex-1 h-px bg-(--color-border)" />
            </div>
          )}

          {/* Search existing */}
          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Rechercher par alias, description, surnom…"
              className="w-full h-11 pl-9 pr-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
            />
          </div>

          {matches.length > 0 && (
            <div className="border border-(--color-border) rounded-xl overflow-hidden mb-3">
              {matches.map(p => (
                <div
                  key={p.id}
                  onClick={() => addExistingPerson(p)}
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-(--color-surface-alt) border-b last:border-0 border-(--color-border) transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                    {personLabel(p).split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-(--color-text)">{personLabel(p)}</p>
                    {p.description && <p className="text-[12px] text-(--color-text-muted) truncate">{p.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* New person form */}
          <div className="flex items-center gap-2 my-3">
            <div className="flex-1 h-px bg-(--color-border)" />
            <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Nouvelle personne</span>
            <div className="flex-1 h-px bg-(--color-border)" />
          </div>

          <div className="space-y-3">
            <input
              value={quickAlias}
              onChange={e => setQuickAlias(e.target.value)}
              placeholder="Alias / surnom (optionnel)"
              className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
            />

            <div>
              <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Sexe perçu</p>
              <div className="flex gap-2">
                {['F', 'H', '?'].map(s => (
                  <button
                    key={s}
                    onClick={() => setQuickSexe(quickSexe === s ? '' : s)}
                    className="flex-1 h-11 rounded-xl border font-semibold text-[14px] transition-colors cursor-pointer"
                    style={{
                      borderColor: quickSexe === s ? 'var(--color-primary)' : 'var(--color-border)',
                      background: quickSexe === s ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: quickSexe === s ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Tranche d&apos;âge</p>
              <div className="grid grid-cols-3 gap-2">
                {['0-6', '7-15', '16-24', '25-39', '40-59', '60+'].map(a => (
                  <button
                    key={a}
                    onClick={() => setQuickAge(quickAge === a ? '' : a)}
                    className="h-11 rounded-xl border font-semibold text-[14px] transition-colors cursor-pointer tabular-nums"
                    style={{
                      borderColor: quickAge === a ? 'var(--color-primary)' : 'var(--color-border)',
                      background: quickAge === a ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: quickAge === a ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Origine</p>
              <div className="flex flex-wrap gap-2">
                {ORIGINE_OPTIONS.map(o => (
                  <button
                    key={o.value}
                    onClick={() => setQuickOrigine(quickOrigine === o.value ? '' : o.value)}
                    className="px-3 h-9 rounded-xl border font-semibold text-[13px] transition-colors cursor-pointer"
                    style={{
                      borderColor: quickOrigine === o.value ? 'var(--color-primary)' : 'var(--color-border)',
                      background: quickOrigine === o.value ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: quickOrigine === o.value ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <input
              value={quickDesc}
              onChange={e => setQuickDesc(e.target.value)}
              placeholder="Description physique (vêtements, signes…)"
              className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
            />

            {(quickAlias || quickDesc) && (
              <button
                onClick={addNewPerson}
                className="w-full h-10 rounded-xl border border-(--color-primary) text-(--color-primary) font-semibold text-[13px] flex items-center justify-center gap-2 hover:bg-(--color-primary-soft) transition-colors cursor-pointer"
              >
                <UserCheck size={15} />
                Ajouter cette personne au groupe
              </button>
            )}
          </div>
        </Card>

        {/* Objet de la demande */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
            Objet de la demande · <span className="text-(--color-primary)">{motif.length} sélectionné{motif.length !== 1 ? 's' : ''}</span>
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {objetsAccueil.map(o => {
              const Icon = ICON_MAP[o.icon]
              const on = motif.includes(o.id)
              return (
                <button
                  key={o.id}
                  onClick={() => toggleMotif(o.id)}
                  className="h-20 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-[12px] font-semibold relative cursor-pointer transition-colors"
                  style={{
                    borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                    background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                    color: on ? 'var(--color-primary)' : 'var(--color-text)',
                  }}
                >
                  {Icon && <Icon size={20} />}
                  <span className="text-center leading-tight px-1">{o.label}</span>
                  {on && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Notes */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Note libre (optionnelle)</h2>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Observations, besoins, suite à donner…"
            rows={4}
            className="w-full p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors"
          />
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/accueil" className="no-underline flex-1">
            <Button variant="ghost" full>Annuler</Button>
          </Link>
          <Button
            variant="primary"
            size="lg"
            full
            disabled={!canSubmit || saving}
            onClick={handleSubmit}
            icon={<Check size={18} strokeWidth={2.5} />}
            className="flex-2"
          >
            {saving ? 'Enregistrement…' : 'Enregistrer la venue'}
          </Button>
        </div>
      </div>
    </>
  )
}
