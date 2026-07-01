'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, MapPin, ChevronDown, Users, Play } from 'lucide-react'
import { ZONES } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function NouvelleMaraudePage() {
  const router = useRouter()
  const [zone, setZone] = useState('Perpignan Est')
  const [agents, setAgents] = useState(['LM'])
  const [starting, setStarting] = useState(false)

  const toggleAgent = (a: string) =>
    setAgents(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])

  const handleStart = async () => {
    if (agents.length === 0 || starting) return
    setStarting(true)
    try {
      const now = new Date()
      const date = now.toISOString().slice(0, 10)
      const res = await fetch('/api/maraudes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          start_time: now.toISOString(),
          zone,
          team_members: agents,
        }),
      })
      if (!res.ok) throw new Error('Erreur création maraude')
      const maraude = await res.json()
      sessionStorage.setItem('maraude_en_cours', JSON.stringify({ id: maraude.id, zone, agents }))
      router.push('/maraude/en-cours')
    } catch {
      setStarting(false)
    }
  }

  return (
    <>
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Tableau de bord
      </Link>

      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Nouvelle maraude</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Configuration avant le départ</p>
      </div>

      <div className="space-y-5">
        {/* Zone */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <MapPin size={12} />Zone de maraude
          </h2>
          <div className="relative">
            <select
              value={zone}
              onChange={e => setZone(e.target.value)}
              className="w-full h-12 pl-4 pr-10 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] font-semibold outline-none focus:border-(--color-primary) appearance-none cursor-pointer transition-colors"
            >
              {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
            <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-(--color-text-faint) pointer-events-none" />
          </div>
        </Card>

        {/* Équipe */}
        <Card padding="md">
          <h2 className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Users size={12} />Équipe
          </h2>
          <div className="space-y-2">
            {[
              { initiales: 'LM', nom: 'Léna M.', role: 'Référente maraude' },
              { initiales: 'YB', nom: 'Yann B.', role: 'Bénévole' },
              { initiales: 'MR', nom: 'Marie R.', role: 'Bénévole' },
            ].map(agent => {
              const on = agents.includes(agent.initiales)
              return (
                <button
                  key={agent.initiales}
                  onClick={() => toggleAgent(agent.initiales)}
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
                    {agent.initiales}
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-(--color-text)">{agent.nom}</p>
                    <p className="text-[12px] text-(--color-text-muted)">{agent.role}</p>
                  </div>
                  <div
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                    style={{
                      borderColor: on ? 'var(--color-primary)' : 'var(--color-border)',
                      background: on ? 'var(--color-primary)' : 'transparent',
                    }}
                  >
                    {on && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Info récap */}
        <div className="px-1 text-sm text-(--color-text-muted) space-y-1">
          <p>📍 Zone : <strong className="text-(--color-text)">{zone}</strong></p>
          <p>👥 Équipe : <strong className="text-(--color-text)">{agents.length} personne{agents.length > 1 ? 's' : ''}</strong></p>
          <p>🕐 Départ : <strong className="text-(--color-text)">{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</strong></p>
        </div>

        <Button
          size="xl"
          full
          icon={<Play size={22} fill="currentColor" />}
          onClick={handleStart}
          disabled={agents.length === 0 || starting}
        >
          {starting ? 'Démarrage…' : 'DÉMARRER LA MARAUDE'}
        </Button>
      </div>
    </>
  )
}
