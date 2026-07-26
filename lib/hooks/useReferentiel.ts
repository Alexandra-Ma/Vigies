'use client'

import { useEffect, useState } from 'react'
import type { ReferentielItem } from '@/lib/types'
import { apiGet } from '@/lib/api/http'

export type { ReferentielItem }

export function useReferentiel<T = ReferentielItem>(endpoint: string | null): T[] {
  const [data, setData] = useState<T[]>([])

  useEffect(() => {
    if (!endpoint) return
    let cancelled = false
    apiGet<T[]>(endpoint)
      .then((d) => { if (!cancelled) setData(d) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [endpoint])

  return data
}
