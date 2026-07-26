'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Check, X } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ToggleChip } from '@/components/ui/ToggleChip'
import { InlineError } from '@/components/ui/InlineError'
import { personLabel } from '@/lib/person'
import { SEXE_LABELS, ORIGINE_OPTIONS, ORIGINE_LABELS } from '@/lib/labels'
import { updatePerson } from '@/lib/api/persons'
import { getErrorMessage } from '@/lib/api/http'
import type { Origine } from '@prisma/client'
import type { UpdatePersonInput } from '@/lib/schemas/person.schema'

export type PersonData = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  description: string | null
  phone: string | null
  email: string | null
  sexe: 'H' | 'F' | null
  tranche_age_id: string | null
  origine: string | null
}

type Tranche = { id: string; label: string }

type FormState = {
  alias: string
  first_name: string
  last_name: string
  description: string
  phone: string
  email: string
  sexe: 'H' | 'F' | ''
  tranche_age_id: string
  origine: string
}

function toForm(p: PersonData): FormState {
  return {
    alias: p.alias ?? '',
    first_name: p.first_name ?? '',
    last_name: p.last_name ?? '',
    description: p.description ?? '',
    phone: p.phone ?? '',
    email: p.email ?? '',
    sexe: p.sexe ?? '',
    tranche_age_id: p.tranche_age_id ?? '',
    origine: p.origine ?? '',
  }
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

function EditField({ label, value, onChange, type = 'text', placeholder }: {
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
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) transition-colors"
      />
    </div>
  )
}

export function PersonProfile({ person: initial, tranchesAge }: { person: PersonData; tranchesAge: Tranche[] }) {
  const router = useRouter()
  const [person, setPerson] = useState<PersonData>(initial)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<FormState>(() => toForm(initial))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const name = personLabel(person)
  const set = (key: keyof FormState) => (v: string) => setForm((f) => ({ ...f, [key]: v }))

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    const body: UpdatePersonInput = {
      tranche_age_id: form.tranche_age_id || null,
      origine: form.origine ? (form.origine as Origine) : null,
    }
    if (form.alias.trim()) body.alias = form.alias.trim()
    if (form.first_name.trim()) body.first_name = form.first_name.trim()
    if (form.last_name.trim()) body.last_name = form.last_name.trim()
    if (form.description.trim()) body.description = form.description.trim()
    if (form.phone.trim()) body.phone = form.phone.trim()
    if (form.email.trim()) body.email = form.email.trim()
    if (form.sexe === 'H' || form.sexe === 'F') body.sexe = form.sexe

    try {
      const updated = await updatePerson(person.id, body)
      setPerson(updated)
      setEditing(false)
      router.refresh()
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm(toForm(person))
    setEditing(false)
    setError(null)
  }

  return (
    <>
      <Card padding="none" className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-3 sm:gap-4">
            <Avatar name={name} size="lg" />
            <div className="flex-1 min-w-0">
              <h1 className="text-[18px] sm:text-[22px] font-bold text-(--color-text) tracking-tight">{name}</h1>
              {person.sexe && <p className="text-[13px] text-(--color-text-muted) mt-0.5">{SEXE_LABELS[person.sexe]}</p>}
              {person.description && <p className="text-[13px] text-(--color-text-muted) mt-1.5 leading-relaxed">{person.description}</p>}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">Profil</p>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-[12px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity cursor-pointer"
          >
            <Pencil size={12} />Modifier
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
                  {(['H', 'F', ''] as const).map((s) => (
                    <ToggleChip key={s || '?'} active={form.sexe === s} onClick={() => set('sexe')(s)} size="md" className="flex-1">
                      {s || '?'}
                    </ToggleChip>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Tranche d&apos;âge</label>
              <div className="flex flex-wrap gap-2">
                {tranchesAge.map((o) => (
                  <ToggleChip
                    key={o.id}
                    active={form.tranche_age_id === o.id}
                    onClick={() => set('tranche_age_id')(form.tranche_age_id === o.id ? '' : o.id)}
                    size="sm"
                  >
                    {o.label}
                  </ToggleChip>
                ))}
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Origine</label>
              <div className="flex flex-wrap gap-2">
                {ORIGINE_OPTIONS.map((o) => (
                  <ToggleChip
                    key={o.id}
                    active={form.origine === o.id}
                    onClick={() => set('origine')(form.origine === o.id ? '' : o.id)}
                    size="sm"
                  >
                    {o.label}
                  </ToggleChip>
                ))}
              </div>
            </div>
            <div className="px-4 py-3">
              <label className="text-[12px] text-(--color-text-muted) font-medium block mb-1.5">Description physique</label>
              <textarea
                value={form.description}
                onChange={(e) => set('description')(e.target.value)}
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
              <InlineError message={error} className="px-3 py-2 text-[13px]" />
              <div className="flex gap-2 ml-auto">
                <Button variant="secondary" size="sm" icon={<X size={14} />} onClick={handleCancel} disabled={saving}>Annuler</Button>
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
                <Field label="Sexe perçu" value={person.sexe ? SEXE_LABELS[person.sexe] : null} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field label="Prénom" value={person.first_name} />
              <div className="sm:border-l border-(--color-border)">
                <Field label="Nom" value={person.last_name} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <Field label="Tranche d'âge" value={person.tranche_age_id ? tranchesAge.find((t) => t.id === person.tranche_age_id)?.label ?? null : null} />
              <div className="sm:border-l border-(--color-border)">
                <Field label="Origine" value={person.origine ? ORIGINE_LABELS[person.origine as Origine] ?? null : null} />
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
