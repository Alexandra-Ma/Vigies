'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue'

/** Champ de recherche qui pousse sa valeur (débouncée) dans l'URL `?param=`. */
export function SearchParamInput({ paramName = 'q', placeholder, delayMs = 300 }: {
  paramName?: string
  placeholder?: string
  delayMs?: number
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(searchParams.get(paramName) ?? '')
  const debounced = useDebouncedValue(value, delayMs)

  useEffect(() => {
    const params = new URLSearchParams(Array.from(searchParams.entries()))
    if (debounced.trim()) params.set(paramName, debounced.trim())
    else params.delete(paramName)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className="relative mb-6">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 pl-10 pr-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
      />
    </div>
  )
}
