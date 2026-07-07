'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronLeft, Clock, Users, MapPin, Pencil, Check, X, FileText, Plus,
} from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'

// ── Types ────────────────────────────────────────────────────────────────────

type PersonItem = { id: string; alias: string | null; first_name: string | null; last_name: string | null; sexe: string | null; tranche_age_id: string | null; origine: string | null }
type RencontrePersonneItem = { person_id: string; person: PersonItem }
type SuiviPersonneItem = { person_id: string; person: PersonItem }

type RencontreItem = {
  id: string
  location_specific: string | null
  services_provided: string[]
  needs_identified: string[]
  observations: string | null
  personnes: RencontrePersonneItem[]
}

type SuiviItem = {
  id: string
  rencontre_id: string | null
  date_debut: string
  date_sortie: string | null
  personnes: SuiviPersonneItem[]
}

type MaraudeDetail = {
  id: string
  date: string
  start_time: string | null
  end_time: string | null
  zone: string | null
  team_members: string[]
  rencontres: RencontreItem[]
  suivis: SuiviItem[]
}

// ── Utils ────────────────────────────────────────────────────────────────────

function personLabel(p: PersonItem): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function initials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
}

function formatTime(iso: string | null) {
  if (!iso) return '–'
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

function durationLabel(start: string | null, end: string | null): string | null {
  if (!start || !end) return null
  const diff = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
  if (diff <= 0) return null
  return `${Math.floor(diff / 60)}h${String(diff % 60).padStart(2, '0')}`
}

// ── EditForm ─────────────────────────────────────────────────────────────────

type EditState = { services_provided: string[]; observations: string; location_specific: string }
type PrestationOption = { id: string; label: string }

function EditForm({
  rencontre,
  onSave,
  onCancel,
}: {
  rencontre: RencontreItem
  onSave: (data: Partial<EditState>) => Promise<void>
  onCancel: () => void
}) {
  const [services, setServices] = useState<string[]>(rencontre.services_provided)
  const [observations, setObservations] = useState(rencontre.observations ?? '')
  const [location, setLocation] = useState(rencontre.location_specific ?? '')
  const [saving, setSaving] = useState(false)
  const [prestations, setPrestations] = useState<PrestationOption[]>([])

  useEffect(() => {
    fetch('/api/prestations?context=maraude&active=true')
      .then(r => r.json())
      .then(data => setPrestations(Array.isArray(data) ? data : []))
      .catch(() => setPrestations([]))
  }, [])

  const toggleService = (s: string) =>
    setServices(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

  const handleSave = async () => {
    setSaving(true)
    await onSave({
      services_provided: services,
      observations: observations || undefined,
      location_specific: location || undefined,
    })
    setSaving(false)
  }

  return (
    <div className="space-y-4 pt-3">
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-2">Services fournis</p>
        <div className="flex flex-wrap gap-2">
          {prestations.map(p => {
            const on = services.includes(p.label)
            return (
              <button
                key={p.id}
                onClick={() => toggleService(p.label)}
                className="px-3 py-1.5 rounded-xl border text-[13px] font-semibold transition-colors cursor-pointer"
                style={{
                  borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                  background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  color: on ? 'var(--color-primary)' : 'var(--color-text)',
                }}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-1.5">Zone</p>
        <input
          value={location}
          onChange={e => setLocation(e.target.value)}
          placeholder="Zone ou adresse précise"
          className="w-full h-10 px-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) transition-colors"
        />
      </div>
      <div>
        <p className="text-[12px] text-(--color-text-muted) font-semibold mb-1.5">Observations</p>
        <textarea
          value={observations}
          onChange={e => setObservations(e.target.value)}
          rows={3}
          placeholder="Notes, besoins identifiés…"
          className="w-full p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[14px] outline-none focus:border-(--color-primary) resize-none transition-colors"
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" size="sm" icon={<X size={14} />} onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button size="sm" icon={<Check size={14} strokeWidth={2.5} />} onClick={handleSave} disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </div>
  )
}

// ── RencontreCard ─────────────────────────────────────────────────────────────

function RencontreCard({
  rencontre,
  suivi,
  maraudeId,
  maraudeDate,
  onUpdated,
  onSuiviCreated,
}: {
  rencontre: RencontreItem
  suivi: SuiviItem | undefined
  maraudeId: string
  maraudeDate: string
  onUpdated: (r: RencontreItem) => void
  onSuiviCreated: (s: SuiviItem) => void
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [creatingFollow, setCreatingFollow] = useState(false)
  const [followError, setFollowError] = useState<string | null>(null)

  const handleSave = async (data: Partial<EditState>) => {
    const res = await fetch(`/api/rencontres/${rencontre.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (res.ok) {
      const updated = await res.json()
      onUpdated({ ...rencontre, ...updated })
      setEditing(false)
    }
  }

  const handleCreateSuivi = async () => {
    setCreatingFollow(true)
    setFollowError(null)
    try {
      const res = await fetch('/api/suivis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maraude_id: maraudeId,
          rencontre_id: rencontre.id,
          date_debut: new Date(maraudeDate).toISOString(),
          notes: rencontre.observations || undefined,
          personnes: rencontre.personnes.map(rp => ({
            person_id: rp.person_id,
            ...(rp.person.sexe === 'H' || rp.person.sexe === 'F' ? { sexe: rp.person.sexe } : {}),
            ...(rp.person.tranche_age_id ? { tranche_age_id: rp.person.tranche_age_id } : {}),
            ...(rp.person.origine ? { origine: rp.person.origine } : {}),
          })),
        }),
      })
      if (res.status === 409) {
        setFollowError('Une ou plusieurs personnes ont déjà un suivi actif.')
        return
      }
      if (!res.ok) throw new Error()
      const s = await res.json()
      onSuiviCreated(s)
      router.push(`/suivis/${s.id}`)
    } catch {
      setFollowError('Erreur lors de la création du suivi.')
    } finally {
      setCreatingFollow(false)
    }
  }

  const names = rencontre.personnes.map(rp => personLabel(rp.person))

  return (
    <Card padding="none">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="flex -space-x-2 shrink-0">
            {names.slice(0, 3).map((n, i) => (
              <Avatar key={i} name={n} size="sm" />
            ))}
            {names.length > 3 && (
              <div className="w-8 h-8 rounded-full bg-(--color-surface-alt) border-2 border-(--color-card) flex items-center justify-center text-[11px] font-bold text-(--color-text-muted)">
                +{names.length - 3}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-semibold text-(--color-text) truncate">{names.join(', ')}</p>
            {rencontre.location_specific && (
              <p className="text-[12px] text-(--color-text-muted) flex items-center gap-1 mt-0.5">
                <MapPin size={11} />{rencontre.location_specific}
              </p>
            )}
          </div>
          {suivi ? (
            <Link href={`/suivis/${suivi.id}`} className="no-underline shrink-0">
              <Badge className="bg-(--color-success-soft) text-(--color-success)">Suivi lié</Badge>
            </Link>
          ) : (
            <button
              onClick={() => setEditing(e => !e)}
              className="shrink-0 flex items-center gap-1 text-[12px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Pencil size={12} />
              {editing ? 'Fermer' : 'Modifier'}
            </button>
          )}
        </div>
      </CardHeader>

      {(rencontre.services_provided.length > 0 || rencontre.observations) && !editing && (
        <CardContent>
          {rencontre.services_provided.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rencontre.services_provided.map(s => <Badge key={s}>{s}</Badge>)}
            </div>
          )}
          {rencontre.observations && (
            <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">
              « {rencontre.observations} »
            </p>
          )}
        </CardContent>
      )}

      {editing && (
        <CardContent>
          <EditForm rencontre={rencontre} onSave={handleSave} onCancel={() => setEditing(false)} />
          <div className="pt-3 border-t border-(--color-border) mt-3">
            <Button
              size="sm"
              full
              icon={<Plus size={14} />}
              onClick={handleCreateSuivi}
              disabled={creatingFollow}
            >
              {creatingFollow ? 'Création…' : 'Créer un suivi pour ce groupe'}
            </Button>
            {followError && (
              <p className="text-[12px] text-(--color-danger) mt-2 text-center">{followError}</p>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function MaraudeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [maraude, setMaraude] = useState<MaraudeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [maraudeId, setMaraudeId] = useState<string>('')

  useEffect(() => {
    params.then(({ id }) => {
      setMaraudeId(id)
      fetch(`/api/maraudes/${id}`)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => setMaraude(data))
        .catch(() => router.push('/maraudes'))
        .finally(() => setLoading(false))
    })
  }, [params, router])

  const handleRencontreUpdated = (updated: RencontreItem) => {
    setMaraude(m => m ? {
      ...m,
      rencontres: m.rencontres.map(r => r.id === updated.id ? updated : r),
    } : m)
  }

  const handleSuiviCreated = (suivi: SuiviItem) => {
    setMaraude(m => m ? { ...m, suivis: [...m.suivis, suivi] } : m)
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-2xl bg-(--color-surface-alt) animate-pulse" />)}
      </div>
    )
  }

  if (!maraude) return null

  const duree = durationLabel(maraude.start_time, maraude.end_time)

  return (
    <>
      <Link href="/maraudes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Retour aux maraudes
      </Link>

      {/* Header */}
      <Card padding="md" className="mb-6">
        <h1 className="text-[18px] sm:text-[20px] font-bold text-(--color-text) tracking-tight capitalize">
          {formatDate(maraude.date)}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[13px] text-(--color-text-muted)">
          <span className="flex items-center gap-1.5">
            <Clock size={13} />
            {formatTime(maraude.start_time)}
            {maraude.end_time ? `–${formatTime(maraude.end_time)}` : ' · en cours'}
            {duree && ` · ${duree}`}
          </span>
          {maraude.zone && (
            <span className="flex items-center gap-1.5">
              <MapPin size={13} />{maraude.zone}
            </span>
          )}
          {maraude.team_members.length > 0 && (
            <span className="flex items-center gap-1.5">
              <Users size={13} />{maraude.team_members.join(', ')}
            </span>
          )}
        </div>
        <div className="flex gap-4 mt-3 pt-3 border-t border-(--color-border)">
          <div>
            <p className="text-[22px] font-bold text-(--color-primary) tabular-nums leading-none">{maraude.rencontres.length}</p>
            <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">rencontre{maraude.rencontres.length !== 1 ? 's' : ''}</p>
          </div>
          <div>
            <p className="text-[22px] font-bold text-(--color-success) tabular-nums leading-none">{maraude.suivis.length}</p>
            <p className="text-[11px] text-(--color-text-muted) font-semibold uppercase tracking-wide">suivi{maraude.suivis.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </Card>

      {/* Liste des rencontres */}
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
        Rencontres · {maraude.rencontres.length}
      </p>

      {maraude.rencontres.length === 0 ? (
        <div className="text-center py-10 text-(--color-text-muted) text-sm">
          <FileText size={32} className="mx-auto mb-3 opacity-30" />
          Aucune rencontre enregistrée
        </div>
      ) : (
        <div className="space-y-3">
          {maraude.rencontres.map(r => {
            const suivi = maraude.suivis.find(s => s.rencontre_id === r.id)
            return (
              <RencontreCard
                key={r.id}
                rencontre={r}
                suivi={suivi}
                maraudeId={maraudeId}
                maraudeDate={maraude.date}
                onUpdated={handleRencontreUpdated}
                onSuiviCreated={handleSuiviCreated}
              />
            )
          })}
        </div>
      )}
    </>
  )
}
