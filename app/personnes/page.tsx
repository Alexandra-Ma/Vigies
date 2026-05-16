import Link from 'next/link'
import { Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { PERSONNES } from '@/lib/data'

export default function PersonnesPage() {
  return (
    <>
      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Personnes</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">{PERSONNES.length} personnes dans la base</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
        <input
          placeholder="Rechercher par alias, description, tag…"
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
        />
      </div>

      <div className="space-y-2">
        {PERSONNES.map(p => (
          <Link key={p.id} href={`/personnes/${p.id}`} className="no-underline block">
            <Card padding="md">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[15px] shrink-0">
                  {p.alias.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[15px] font-semibold text-(--color-text)">{p.alias}</p>
                    <span className="text-[12px] text-(--color-text-muted)">{p.sexe} · {p.age}</span>
                  </div>
                  <p className="text-[13px] text-(--color-text-muted) mt-0.5 line-clamp-1">{p.desc}</p>
                  <div className="flex gap-1.5 flex-wrap mt-2">
                    {p.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}
                  </div>
                </div>
                <p className="text-[12px] text-(--color-text-faint) shrink-0">{p.lastSeen}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
