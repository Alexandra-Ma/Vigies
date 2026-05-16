'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Users, FolderOpen } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/Button'

const MESURE_LABELS: Record<string, string> = {
  JEUNES_MARAUDE_MIXTE: 'Jeunes maraude mixte',
  FAMILLE_MARAUDE_MIXTE: 'Famille maraude mixte',
  EMR: 'EMR',
}

const MOCK_SUIVIS: SuiviResume[] = [
  {
    id: 'mock-1',
    date_debut: '2025-02-10T00:00:00.000Z',
    date_sortie: null,
    personnes: [
      { person_id: 'p1', person: { id: 'p1', alias: 'Marco', first_name: null, last_name: null } },
    ],
    situation_initiale: { mesures: ['JEUNES_MARAUDE_MIXTE'] },
  },
  {
    id: 'mock-2',
    date_debut: '2025-01-15T00:00:00.000Z',
    date_sortie: null,
    personnes: [
      { person_id: 'p2', person: { id: 'p2', alias: null, first_name: 'Fatima', last_name: 'B.' } },
      { person_id: 'p3', person: { id: 'p3', alias: null, first_name: 'Karim', last_name: 'B.' } },
    ],
    situation_initiale: { mesures: ['FAMILLE_MARAUDE_MIXTE'] },
  },
  {
    id: 'mock-3',
    date_debut: '2024-11-03T00:00:00.000Z',
    date_sortie: '2025-03-20T00:00:00.000Z',
    personnes: [
      { person_id: 'p4', person: { id: 'p4', alias: 'Luc', first_name: null, last_name: null } },
    ],
    situation_initiale: { mesures: ['EMR'] },
  },
  {
    id: 'mock-4',
    date_debut: '2025-04-01T00:00:00.000Z',
    date_sortie: null,
    personnes: [
      { person_id: 'p5', person: { id: 'p5', alias: null, first_name: 'Amina', last_name: 'S.' } },
      { person_id: 'p6', person: { id: 'p6', alias: null, first_name: 'Youssef', last_name: 'S.' } },
      { person_id: 'p7', person: { id: 'p7', alias: null, first_name: 'Nora', last_name: 'S.' } },
    ],
    situation_initiale: null,
  },
]

type PersonneResume = {
  person_id: string
  person: { id: string; alias: string | null; first_name: string | null; last_name: string | null }
}

type SuiviResume = {
  id: string
  date_debut: string
  date_sortie: string | null
  personnes: PersonneResume[]
  situation_initiale: { mesures: string[] } | null
}

function personLabel(p: PersonneResume['person']): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function initials(label: string): string {
  return label.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

type Tab = 'actifs' | 'clos' | 'tous'

export default function SuivisPage() {
  const [suivis, setSuivis] = useState<SuiviResume[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('actifs')

  useEffect(() => {
    setLoading(true)
    fetch('/api/suivis')
      .then(r => r.json())
      .then(data => setSuivis(Array.isArray(data) && data.length > 0 ? data : MOCK_SUIVIS))
      .catch(() => setSuivis(MOCK_SUIVIS))
      .finally(() => setLoading(false))
  }, [])

  const filtered = suivis.filter(s => {
    if (tab === 'actifs') return !s.date_sortie
    if (tab === 'clos') return !!s.date_sortie
    return true
  })

  const tabs: { key: Tab; label: string }[] = [
    { key: 'actifs', label: 'Actifs' },
    { key: 'clos', label: 'Clos' },
    { key: 'tous', label: 'Tous' },
  ]

  return (
    <>
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Suivis maraude</h1>
          <p className="text-sm text-(--color-text-muted) mt-1">
            {loading ? '…' : `${suivis.length} dossier${suivis.length !== 1 ? 's' : ''} au total`}
          </p>
        </div>
        <Link href="/suivis/nouveau" className="shrink-0">
          <Button size="sm" icon={<Plus size={15} />}>
            Nouveau suivi
          </Button>
        </Link>
      </div>

      <div className="flex gap-1 mb-5 p-1 bg-(--color-surface-alt) rounded-xl">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="flex-1 h-9 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer"
            style={{
              background: tab === t.key ? 'var(--color-surface)' : 'transparent',
              color: tab === t.key ? 'var(--color-text)' : 'var(--color-text-muted)',
              boxShadow: tab === t.key ? '0 1px 3px rgba(0,0,0,.08)' : 'none',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-2xl bg-(--color-surface-alt) animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-(--color-text-muted)">
          <FolderOpen size={40} className="text-(--color-text-faint)" />
          <p className="text-[15px] font-semibold text-(--color-text)">Aucun suivi {tab === 'actifs' ? 'actif' : tab === 'clos' ? 'clos' : ''}</p>
          <p className="text-[13px]">Les dossiers apparaîtront ici</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(s => {
            const labels = s.personnes.map(p => personLabel(p.person))
            const isGroupe = labels.length > 1
            const actif = !s.date_sortie

            return (
              <Link key={s.id} href={`/suivis/${s.id}`} className="no-underline block">
                <Card padding="md">
                  <div className="flex items-start gap-3">
                    <div className="flex shrink-0">
                      {labels.slice(0, 3).map((l, i) => (
                        <div
                          key={i}
                          className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-[13px] border-2 border-(--color-surface)"
                          style={{
                            background: actif ? 'var(--color-primary-soft)' : 'var(--color-surface-alt)',
                            color: actif ? 'var(--color-primary)' : 'var(--color-text-muted)',
                            marginLeft: i > 0 ? '-10px' : '0',
                            zIndex: labels.length - i,
                            position: 'relative',
                          }}
                        >
                          {initials(l)}
                        </div>
                      ))}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-(--color-text) truncate">
                          {labels.length === 0
                            ? 'Suivi sans personne'
                            : isGroupe
                            ? labels.slice(0, 2).join(', ') + (labels.length > 2 ? ` +${labels.length - 2}` : '')
                            : labels[0]}
                        </p>
                        {isGroupe && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--color-text-muted)">
                            <Users size={11} />
                            {labels.length}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-[12px] text-(--color-text-muted)">
                          Depuis le {formatDate(s.date_debut)}
                        </span>
                        {actif ? (
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                            style={{ background: 'var(--color-success-soft)', color: 'var(--color-success)' }}
                          >
                            En cours
                          </span>
                        ) : (
                          <span className="text-[12px] text-(--color-text-faint)">
                            Clos le {formatDate(s.date_sortie!)}
                          </span>
                        )}
                      </div>

                      {s.situation_initiale && s.situation_initiale.mesures.length > 0 && (
                        <div className="flex gap-1.5 flex-wrap mt-2">
                          {s.situation_initiale.mesures.map(m => (
                            <Badge key={m} variant="primary">
                              {MESURE_LABELS[m] ?? m}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
