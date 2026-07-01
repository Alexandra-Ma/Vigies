'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'

const GENDER_LABEL: Record<string, string> = {
  MALE: 'H', FEMALE: 'F', OTHER: 'Autre', UNKNOWN: '?',
}

const AGE_LABEL: Record<string, string> = {
  UNDER_18: '< 18 ans', AGE_18_25: '18-25', AGE_26_40: '26-40',
  AGE_41_60: '41-60', OVER_60: '60+', UNKNOWN: '?',
}

const ORIGIN_LABEL: Record<string, string> = {
  FRENCH: 'FR', EU: 'UE', NON_EU: 'Hors-UE', UNKNOWN: '?',
}

type PersonItem = {
  id: string
  alias: string | null
  first_name: string | null
  last_name: string | null
  gender: string | null
  age_range: string | null
  nationality_category: string | null
  description: string | null
}

function personLabel(p: PersonItem): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function personInitials(label: string): string {
  return label.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function demogLine(p: PersonItem): string {
  const parts = [
    p.gender ? GENDER_LABEL[p.gender] : null,
    p.age_range ? AGE_LABEL[p.age_range] : null,
    p.nationality_category && p.nationality_category !== 'UNKNOWN' ? ORIGIN_LABEL[p.nationality_category] : null,
  ].filter(Boolean)
  return parts.join(' · ')
}

export default function PersonnesPage() {
  const [persons, setPersons] = useState<PersonItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetch('/api/persons')
      .then(r => r.json())
      .then(data => setPersons(Array.isArray(data) ? data : []))
      .catch(() => setPersons([]))
      .finally(() => setLoading(false))
  }, [])

  const search = useCallback((q: string) => {
    setLoading(true)
    const url = q.trim()
      ? `/api/persons/search?q=${encodeURIComponent(q)}`
      : '/api/persons'
    fetch(url)
      .then(r => r.json())
      .then(data => setPersons(Array.isArray(data) ? data : []))
      .catch(() => setPersons([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const t = setTimeout(() => search(query), 300)
    return () => clearTimeout(t)
  }, [query, search])

  return (
    <>
      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Personnes</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">
          {loading ? '…' : `${persons.length} personne${persons.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher par alias, prénom, nom…"
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 rounded-2xl bg-(--color-surface-alt) animate-pulse" />
          ))}
        </div>
      ) : persons.length === 0 ? (
        <div className="text-center py-16 text-(--color-text-muted) text-sm">
          {query ? 'Aucun résultat pour cette recherche' : 'Aucune personne dans la base'}
        </div>
      ) : (
        <div className="space-y-2">
          {persons.map(p => {
            const label = personLabel(p)
            const demo = demogLine(p)
            return (
              <Link key={p.id} href={`/personnes/${p.id}`} className="no-underline block">
                <Card padding="md">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[15px] shrink-0">
                      {personInitials(label)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15px] font-semibold text-(--color-text)">{label}</p>
                        {demo && <span className="text-[12px] text-(--color-text-muted)">{demo}</span>}
                      </div>
                      {p.description && (
                        <p className="text-[13px] text-(--color-text-muted) mt-0.5 line-clamp-1">{p.description}</p>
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
