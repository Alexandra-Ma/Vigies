'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronLeft, Search, Check, UserPlus,
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass,
} from 'lucide-react'
import { OBJETS_ACCUEIL } from '@/lib/data'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const ICON_MAP: Record<string, React.ElementType> = {
  FileText, Droplets, Mail, Shirt, Utensils, Heart, Pill, Compass,
  UserPlus,
}


type ApiPerson = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
}

function personLabel(p: ApiPerson): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

export default function AjoutVenuePage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<ApiPerson[]>([])
  const [selected, setSelected] = useState<ApiPerson | null>(null)
  const [quickAlias, setQuickAlias] = useState('')
  const [quickSexe, setQuickSexe] = useState('')
  const [quickAge, setQuickAge] = useState('')
  const [quickDesc, setQuickDesc] = useState('')
  const [motif, setMotif] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(false)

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

  const toggleMotif = (id: string) =>
    setMotif(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id])

  const canSubmit = !!(selected || quickAlias || quickDesc) && motif.length > 0

  const handleSubmit = async () => {
    if (!canSubmit || saving) return
    setSaving(true)
    try {
      const motifLabels = motif.map(id => OBJETS_ACCUEIL.find(o => o.id === id)?.label ?? id)
      const body: Record<string, unknown> = {
        request_object: motifLabels[0] ?? 'Accueil',
        items_delivered: motifLabels,
        staff_member: 'LM',
        notes: notes || undefined,
        visit_date: new Date().toISOString(),
      }
      if (selected) {
        body.person_id = selected.id
      } else {
        const newPerson: Record<string, unknown> = {}
        if (quickAlias) newPerson.alias = quickAlias
        if (quickDesc) newPerson.description = quickDesc
        if (quickSexe === 'F' || quickSexe === 'H') newPerson.sexe = quickSexe
        if (!newPerson.alias && !newPerson.description) {
          newPerson.description = `Passage centre — ${new Date().toLocaleDateString('fr-FR')}`
        }
        body.new_person = newPerson
      }
      const res = await fetch('/api/center-visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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
        {/* Person search */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Personne</h2>

          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setSelected(null) }}
              placeholder="Alias, description, surnom…"
              className="w-full h-11 pl-9 pr-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
            />
          </div>

          {selected && (
            <div className="flex items-center gap-3 px-3 py-2.5 bg-(--color-primary-soft) rounded-xl mb-3">
              <div className="w-9 h-9 rounded-xl bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center font-bold text-[13px] shrink-0">
                {personLabel(selected).split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-(--color-text)">{personLabel(selected)}</p>
                {selected.description && <p className="text-[12px] text-(--color-text-muted) truncate">{selected.description}</p>}
              </div>
              <button onClick={() => { setSelected(null); setQuery('') }} className="text-[12px] font-semibold text-(--color-primary) cursor-pointer">
                Changer
              </button>
            </div>
          )}

          {!selected && matches.length > 0 && (
            <div className="border border-(--color-border) rounded-xl overflow-hidden mb-3">
              {matches.map(p => (
                <div
                  key={p.id}
                  onClick={() => { setSelected(p); setQuery(personLabel(p)) }}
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

          {!selected && (
            <>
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
                    {['F', 'H', 'Autre', '?'].map(s => (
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

                <input
                  value={quickDesc}
                  onChange={e => setQuickDesc(e.target.value)}
                  placeholder="Description physique (vêtements, signes…)"
                  className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors"
                />
              </div>
            </>
          )}
        </Card>

        {/* Objet de la demande */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
            Objet de la demande · <span className="text-(--color-primary)">{motif.length} sélectionné{motif.length !== 1 ? 's' : ''}</span>
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {OBJETS_ACCUEIL.map(o => {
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
