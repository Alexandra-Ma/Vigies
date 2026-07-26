import Link from 'next/link'
import { User, MoreVertical } from 'lucide-react'
import type { VenueItem } from './types'

function venueLabel(v: VenueItem): string {
  return v.personnes.map((p) => p.label).join(' + ')
}

export function VenueRow({ venue: v }: { venue: VenueItem }) {
  return (
    <div className="border-b border-(--color-border) transition-colors" style={{ background: v.isFresh ? 'var(--color-success-soft)' : 'transparent' }}>
      {/* Mobile */}
      <div className="md:hidden px-4 py-3 flex gap-3">
        <div className="font-mono text-[12px] font-semibold text-(--color-text-muted) tabular-nums w-10 shrink-0 pt-0.5">{v.heure}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[14px] font-semibold text-(--color-text) truncate">{venueLabel(v)}</span>
            <div className="ml-auto w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 bg-(--color-primary-soft) text-(--color-primary)">{v.agent}</div>
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {v.motif.map((m) => (
              <span key={m} className="px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[11px] font-semibold text-(--color-text) border border-(--color-border)">{m}</span>
            ))}
          </div>
          {v.notes && <p className="mt-1 text-[12px] text-(--color-text-muted) italic">« {v.notes} »</p>}
          {v.personnes.length === 1 && (
            <Link href={`/personnes/${v.personnes[0].id}`} className="text-[12px] text-(--color-primary) font-medium mt-1 flex items-center gap-1 no-underline hover:underline">
              <User size={11} />Voir fiche
            </Link>
          )}
          {v.personnes.length > 1 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {v.personnes.map((p) => (
                <Link key={p.id} href={`/personnes/${p.id}`} className="text-[12px] text-(--color-primary) font-medium flex items-center gap-0.5 no-underline hover:underline">
                  <User size={10} />{p.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden md:grid grid-cols-[70px_1fr_2fr_56px_32px] gap-4 px-5 py-3.5 items-start">
        <div className="font-mono text-[13px] font-semibold text-(--color-text) tabular-nums">{v.heure}</div>
        <div>
          <div className="text-[14px] font-semibold text-(--color-text)">{venueLabel(v)}</div>
          {v.personnes.length === 1 ? (
            <Link href={`/personnes/${v.personnes[0].id}`} className="text-[12px] text-(--color-primary) font-medium mt-0.5 flex items-center gap-1 no-underline hover:underline">
              <User size={11} />Voir fiche
            </Link>
          ) : (
            <div className="flex flex-wrap gap-2 mt-0.5">
              {v.personnes.map((p) => (
                <Link key={p.id} href={`/personnes/${p.id}`} className="text-[12px] text-(--color-primary) font-medium flex items-center gap-0.5 no-underline hover:underline">
                  <User size={10} />{p.label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="flex flex-wrap gap-1">
            {v.motif.map((m) => (
              <span key={m} className="px-2 py-0.5 rounded-full bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text) border border-(--color-border)">{m}</span>
            ))}
          </div>
          {v.notes && <p className="mt-1.5 text-[12px] text-(--color-text-muted) italic pl-2 border-l-2 border-(--color-border) leading-snug">« {v.notes} »</p>}
        </div>
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold bg-(--color-primary-soft) text-(--color-primary)">{v.agent}</div>
        <button className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-faint) hover:bg-(--color-surface-alt) transition-colors cursor-pointer">
          <MoreVertical size={15} />
        </button>
      </div>
    </div>
  )
}
