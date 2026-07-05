'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Check, X } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Separator } from '@/components/ui/separator'

export type PersonData = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
  phone: string | null
  email: string | null
  sexe: 'H' | 'F' | null
  tranche_age: string | null
  origine: string | null
}

type FormState = {
  alias: string
  first_name: string
  last_name: string
  description: string
  phone: string
  email: string
  sexe: 'H' | 'F' | ''
  tranche_age: string
  origine: string
}

const SEXE_LABEL: Record<string, string> = { H: 'Homme', F: 'Femme' }

const TRANCHE_AGE_OPTIONS = [
  { value: 'AGE_0_6', label: '0-6 ans' },
  { value: 'AGE_7_15', label: '7-15 ans' },
  { value: 'AGE_16_24', label: '16-24 ans' },
  { value: 'AGE_25_36', label: '25-36 ans' },
  { value: 'AGE_37_45', label: '37-45 ans' },
  { value: 'AGE_46_59', label: '46-59 ans' },
  { value: 'AGE_60_PLUS', label: '60 ans +' },
]

const ORIGINE_OPTIONS = [
  { value: 'NATIONALITE_FRANCAISE', label: 'Française' },
  { value: 'UE', label: 'UE' },
  { value: 'HORS_UE', label: 'Hors UE' },
  { value: 'ORIGINE_DEPARTEMENT', label: 'Département' },
  { value: 'AUTRE_DEPARTEMENT', label: 'Autre dépt.' },
]

const TRANCHE_LABEL: Record<string, string> = Object.fromEntries(TRANCHE_AGE_OPTIONS.map(o => [o.value, o.label]))
const ORIGINE_LABEL: Record<string, string> = Object.fromEntries(ORIGINE_OPTIONS.map(o => [o.value, o.label]))

function displayName(p: Pick<PersonData, 'alias' | 'first_name' | 'last_name'>): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-start gap-4 px-4 py-3.5">
      <div className="flex-1 min-w-0">
        <p className="text-[12px] text-(--color-text-muted) font-medium">{label}</p>
        <p className="text-[14px] text-(--color-text) font-semibold mt-0.5">
          {value || <span className="text-(--color-text-faint) font-normal italic">Non renseigné</span>}
        </p>
      </div>
    </div>
  )
}

function EditField({
  label, value, onChange, type = 'text', placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
}) {
  return (
    <div className="px-4 py-3">
      <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) transition-colors"
      />
    </div>
  )
}

export function PersonProfile({ person: initial }: { person: PersonData }) {
  const router = useRouter()
  const [person, setPerson] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<FormState>({
    alias: initial.alias ?? '',
    first_name: initial.first_name ?? '',
    last_name: initial.last_name ?? '',
    description: initial.description ?? '',
    phone: initial.phone ?? '',
    email: initial.email ?? '',
    sexe: (initial.sexe as 'H' | 'F' | '') ?? '',
    tranche_age: initial.tranche_age ?? '',
    origine: initial.origine ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const name = displayName(person)

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      const body: Record<string, string | null | undefined> = {}
      if (form.alias.trim()) body.alias = form.alias.trim()
      if (form.first_name.trim()) body.first_name = form.first_name.trim()
      if (form.last_name.trim()) body.last_name = form.last_name.trim()
      if (form.description.trim()) body.description = form.description.trim()
      if (form.phone.trim()) body.phone = form.phone.trim()
      if (form.email.trim()) body.email = form.email.trim()
      if (form.sexe === 'H' || form.sexe === 'F') body.sexe = form.sexe
      body.tranche_age = form.tranche_age || null
      body.origine = form.origine || null

      const res = await fetch(`/api/persons/${person.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      const updated = await res.json()
      setPerson(updated)
      setEditing(false)
      router.refresh()
    } catch {
      setError('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm({
      alias: person.alias ?? '',
      first_name: person.first_name ?? '',
      last_name: person.last_name ?? '',
      description: person.description ?? '',
      phone: person.phone ?? '',
      email: person.email ?? '',
      sexe: (person.sexe as 'H' | 'F' | '') ?? '',
      tranche_age: person.tranche_age ?? '',
      origine: person.origine ?? '',
    })
    setEditing(false)
    setError(null)
  }

  const set = (key: keyof FormState) => (v: string) => setForm(f => ({ ...f, [key]: v }))

  return (
    <>
      {/* Header */}
      <Card padding="none" className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-3 sm:gap-4">
            <Avatar name={name} size="lg" />
            <div className="flex-1 min-w-0">
              <h1 className="text-[18px] sm:text-[22px] font-bold text-(--color-text) tracking-tight">{name}</h1>
              {person.sexe && (
                <p className="text-[13px] text-(--color-text-muted) mt-0.5">{SEXE_LABEL[person.sexe]}</p>
              )}
              {person.description && (
                <p className="text-[13px] text-(--color-text-muted) mt-1.5 leading-relaxed">{person.description}</p>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Profil éditable */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Profil</p>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity cursor-pointer"
          >
            <Pencil size={12} />
            Modifier
          </button>
        )}
      </div>

      <Card padding="none" className="mb-6">
        {editing ? (
          <div className="divide-y divide-(--color-border)">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <EditField label="Alias / surnom" value={form.alias} onChange={set('alias')} placeholder="Ex : Marco, La Casquette…" />
              <div className="sm:border-l border-(--color-border)">
                <EditField label="Prénom" value={form.first_name} onChange={set('first_name')} placeholder="Prénom" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <EditField label="Nom" value={form.last_name} onChange={set('last_name')} placeholder="Nom de famille" />
              <div className="sm:border-l border-(--color-border) px-4 py-3">
                <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Sexe perçu</label>
                <div className="flex gap-2">
                  {(['H', 'F', ''] as const).map(s => (
                    <button
                      key={s || '?'}
                      onClick={() => set('sexe')(s)}
                      className="flex-1 h-10 rounded-lg border font-semibold text-[14px] transition-colors cursor-pointer"
                      style={{
                        borderColor: form.sexe === s ? 'var(--color-primary)' : 'var(--color-border)',
                        background: form.sexe === s ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                        color: form.sexe === s ? 'var(--color-primary)' : 'var(--color-text)',
                      }}
                    >
                      {s || '?'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Tranche d&apos;âge</label>
              <div className="flex flex-wrap gap-2">
                {TRANCHE_AGE_OPTIONS.map(o => (
                  <button
                    key={o.value}
                    onClick={() => set('tranche_age')(form.tranche_age === o.value ? '' : o.value)}
                    className="px-3 h-9 rounded-lg border font-semibold text-[13px] transition-colors cursor-pointer"
                    style={{
                      borderColor: form.tranche_age === o.value ? 'var(--color-primary)' : 'var(--color-border)',
                      background: form.tranche_age === o.value ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: form.tranche_age === o.value ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Origine</label>
              <div className="flex flex-wrap gap-2">
                {ORIGINE_OPTIONS.map(o => (
                  <button
                    key={o.value}
                    onClick={() => set('origine')(form.origine === o.value ? '' : o.value)}
                    className="px-3 h-9 rounded-lg border font-semibold text-[13px] transition-colors cursor-pointer"
                    style={{
                      borderColor: form.origine === o.value ? 'var(--color-primary)' : 'var(--color-border)',
                      background: form.origine === o.value ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: form.origine === o.value ? 'var(--color-primary)' : 'var(--color-text)',
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Description physique</label>
              <textarea
                value={form.description}
                onChange={e => set('description')(e.target.value)}
                placeholder="Vêtements, signes particuliers, animal…"
                rows={3}
                className="w-full p-3 rounded-lg border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <EditField label="Téléphone" value={form.phone} onChange={set('phone')} type="tel" placeholder="+33 6 …" />
              <div className="sm:border-l border-(--color-border)">
                <EditField label="Email" value={form.email} onChange={set('email')} type="email" placeholder="adresse@…" />
              </div>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              {error && <p className="text-[13px] text-(--color-danger)">{error}</p>}
              <div className="flex gap-2 ml-auto">
                <Button variant="secondary" size="sm" icon={<X size={14} />} onClick={handleCancel} disabled={saving}>
                  Annuler
                </Button>
                <Button size="sm" icon={saving ? undefined : <Check size={14} strokeWidth={2.5} />} onClick={handleSave} disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-(--color-border)">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field label="Alias / surnom" value={person.alias} />
              <div className="sm:border-l border-(--color-border)">
                <Field label="Sexe perçu" value={person.sexe ? SEXE_LABEL[person.sexe] : null} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field label="Prénom" value={person.first_name} />
              <div className="sm:border-l border-(--color-border)">
                <Field label="Nom" value={person.last_name} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field label="Tranche d'âge" value={person.tranche_age ? TRANCHE_LABEL[person.tranche_age] ?? null : null} />
              <div className="sm:border-l border-(--color-border)">
                <Field label="Origine" value={person.origine ? ORIGINE_LABEL[person.origine] ?? null : null} />
              </div>
            </div>
            <Field label="Description physique" value={person.description} />
            {(person.phone || person.email) && (
              <div className="grid grid-cols-1 sm:grid-cols-2">
                <Field label="Téléphone" value={person.phone} />
                <div className="sm:border-l border-(--color-border)">
                  <Field label="Email" value={person.email} />
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </>
  )
}
