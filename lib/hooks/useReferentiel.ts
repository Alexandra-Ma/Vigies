'use client'

import { useEffect, useState } from 'react'

export type ReferentielItem = { id: string; label: string }

export function useReferentiel<T = ReferentielItem>(endpoint: string | null): T[] {
  const [data, setData] = useState<T[]>([])

  useEffect(() => {
    if (!endpoint) return
    fetch(endpoint)
      .then((r) => (r.ok ? r.json() : []))
      .then(setData)
      .catch(() => {})
  }, [endpoint])

  return data
}
