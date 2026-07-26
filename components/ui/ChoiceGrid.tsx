'use client'

import type { Option } from '@/lib/labels'
import { ToggleChip } from './ToggleChip'

const colClass = (cols: number) =>
  ({ 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[cols] ?? 'grid-cols-2')

export function MultiGrid({ options, value, onChange, cols = 2 }: {
  options: Option[]; value: string[]; onChange: (v: string[]) => void; cols?: 2 | 3 | 4
}) {
  return (
    <div className={`grid ${colClass(cols)} gap-2`}>
      {options.map((o) => (
        <ToggleChip
          key={o.id}
          active={value.includes(o.id)}
          size="md"
          className="justify-start text-left"
          onClick={() => onChange(value.includes(o.id) ? value.filter((v) => v !== o.id) : [...value, o.id])}
        >
          {o.label}
        </ToggleChip>
      ))}
    </div>
  )
}

export function RadioGrid({ options, value, onChange, cols = 2 }: {
  options: Option[]; value: string | null; onChange: (v: string | null) => void; cols?: 2 | 3 | 4
}) {
  return (
    <div className={`grid ${colClass(cols)} gap-2`}>
      {options.map((o) => (
        <ToggleChip
          key={o.id}
          active={value === o.id}
          size="md"
          className="justify-start text-left"
          onClick={() => onChange(value === o.id ? null : o.id)}
        >
          {o.label}
        </ToggleChip>
      ))}
    </div>
  )
}
