import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { SuiviListItem } from '@/components/suivi/SuiviListItem'
import { listSuivis } from '@/lib/services/suivi-maraude.service'

const TABS = [
  { key: 'actifs', label: 'Actifs' },
  { key: 'clos', label: 'Clos' },
  { key: 'tous', label: 'Tous' },
] as const
type Tab = (typeof TABS)[number]['key']

export default async function SuivisPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: tabParam } = await searchParams
  const tab: Tab = tabParam === 'clos' ? 'clos' : tabParam === 'tous' ? 'tous' : 'actifs'

  const suivis = await listSuivis()
  const filtered = suivis.filter((s) => (tab === 'actifs' ? !s.date_sortie : tab === 'clos' ? !!s.date_sortie : true))

  return (
    <>
      <PageHeader
        title="Suivis maraude"
        subtitle={`${suivis.length} dossier${suivis.length !== 1 ? 's' : ''} au total`}
        action={
          <Link href="/suivis/nouveau" className="no-underline">
            <Button size="sm" icon={<Plus size={15} />}>Nouveau suivi</Button>
          </Link>
        }
      />

      <div className="flex gap-1 mb-5 p-1 bg-(--color-surface-alt) rounded-xl">
        {TABS.map((t) => {
          const isActive = tab === t.key
          return (
            <Link
              key={t.key}
              href={`/suivis?tab=${t.key}`}
              replace
              scroll={false}
              className="flex-1 h-9 rounded-lg text-[13px] font-semibold transition-colors no-underline flex items-center justify-center"
              style={{
                background: isActive ? 'var(--color-surface)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)',
                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,.08)' : 'none',
              }}
            >
              {t.label}
            </Link>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`Aucun suivi ${tab === 'actifs' ? 'actif' : tab === 'clos' ? 'clos' : ''}`.trim()}
          description="Les dossiers apparaîtront ici"
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((s) => (
            <SuiviListItem key={s.id} suivi={s} />
          ))}
        </div>
      )}
    </>
  )
}
