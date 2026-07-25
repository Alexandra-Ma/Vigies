'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Users, Play, Check } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { InlineError } from '@/components/ui/InlineError'
import { ZoneCombobox, type ZoneItem } from '@/components/ui/ZoneCombobox'
import { createMaraude } from '@/lib/api/maraudes'
import { setMaraudeEnCours } from '@/lib/maraude-session'
import { getErrorMessage } from '@/lib/api/http'
import { toISODate, formatTime } from '@/lib/format'
import { initialsOf } from '@/lib/person'

export type AgentOption = { id: string; label: string }

export function NouvelleMaraudeForm({ agents }: { agents: AgentOption[] }) {
  const router = useRouter()
  const [zone, setZone] = useState<ZoneItem | null>(null)
  const [selected, setSelected] = useState<string[]>(agents[0] ? [agents[0].id] : [])
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const teamLabels = agents.filter((a) => selected.includes(a.id)).map((a) => a.label)

  const handleStart = async () => {
    if (selected.length === 0 || !zone || starting) return
    setStarting(true)
    setError(null)
    try {
      const now = new Date()
      const maraude = await createMaraude({
        date: toISODate(now),
        start_time: now.toISOString(),
        zone_id: zone.id,
        team_members: teamLabels,
      })
      setMaraudeEnCours({ id: maraude.id, zone: zone.label, agents: teamLabels })
      router.push('/maraude/en-cours')
    } catch (e) {
      setError(getErrorMessage(e))
      setStarting(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="md">
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <MapPin size={12} />Zone de maraude
        </h2>
        <ZoneCombobox value={zone} onChange={setZone} placeholder="Rechercher ou créer une zone…" />
      </Card>

      <Card padding="md">
        <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <Users size={12} />Équipe
        </h2>
        {agents.length === 0 ? (
          <p className="text-[13px] text-(--color-text-muted)">Aucun utilisateur actif.</p>
        ) : (
          <div className="space-y-2">
            {agents.map((agent) => {
              const on = selected.includes(agent.id)
              return (
                <button
                  key={agent.id}
                  onClick={() => toggle(agent.id)}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-colors cursor-pointer text-left"
                  style={{
                    borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                    background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0"
                    style={{
                      background: on ? 'var(--color-primary)' : 'var(--color-surface-alt)',
                      color: on ? 'var(--color-on-primary)' : 'var(--color-text-muted)',
                    }}
                  >
                    {initialsOf(agent.label)}
                  </div>
                  <p className="flex-1 text-[14px] font-semibold text-(--color-text)">{agent.label}</p>
                  <div
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                    style={{
                      borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                      background: on ? 'var(--color-primary)' : 'transparent',
                    }}
                  >
                    {on && <Check size={12} strokeWidth={3} className="text-white" />}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </Card>

      <div className="px-1 text-sm text-(--color-text-muted) space-y-1">
        <p>📍 Zone : <strong className="text-(--color-text)">{zone?.label ?? 'Non renseignée'}</strong></p>
        <p>👥 Équipe : <strong className="text-(--color-text)">{selected.length} personne{selected.length > 1 ? 's' : ''}</strong></p>
        <p>🕐 Départ : <strong className="text-(--color-text)">{formatTime(new Date())}</strong></p>
      </div>

      <InlineError message={error} />

      <Button
        size="xl"
        full
        icon={<Play size={22} fill="currentColor" />}
        onClick={handleStart}
        disabled={selected.length === 0 || !zone || starting}
      >
        {starting ? 'Démarrage…' : 'DÉMARRER LA MARAUDE'}
      </Button>
    </div>
  )
}
