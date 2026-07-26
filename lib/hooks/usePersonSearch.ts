'use client'

import { useEffect, useState } from 'react'
import type { Person } from '@/lib/types'
import { searchPersons } from '@/lib/api/persons'
import { getErrorMessage } from '@/lib/api/http'
import { useDebouncedValue } from './useDebouncedValue'

/** Recherche personnes débouncée (remplace les 4 copies inline du pattern). */
export function usePersonSearch(
  query: string,
  opts?: { minLength?: number; delayMs?: number },
): { results: Person[]; searching: boolean; error: string | null } {
  const minLength = opts?.minLength ?? 1
  const debounced = useDebouncedValue(query.trim(), opts?.delayMs ?? 250)
  const [results, setResults] = useState<Person[]>([])
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (debounced.length < minLength) {
      setResults([])
      setSearching(false)
      setError(null)
      return
    }
    let cancelled = false
    setSearching(true)
    setError(null)
    searchPersons(debounced)
      .then((r) => { if (!cancelled) setResults(r) })
      .catch((e) => { if (!cancelled) { setError(getErrorMessage(e)); setResults([]) } })
      .finally(() => { if (!cancelled) setSearching(false) })
    return () => { cancelled = true }
  }, [debounced, minLength])

  return { results, searching, error }
}
