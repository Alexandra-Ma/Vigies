'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Users, Settings, Heart, Filter, FileText, LayoutDashboard, Menu, X, HeartHandshake, ClipboardList, ListChecks, Map, Home, Users2, Wallet, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import type { AdminCounts } from '@/lib/services/admin-counts.service'

type RailItem = { href: string; label: string; icon: LucideIcon; count: number | null }
type RailGroup = { group: string; items: RailItem[] }

function buildRail(counts: AdminCounts): RailGroup[] {
  return [
    {
      group: 'Comptes',
      items: [
        { href: '/admin/utilisateurs', label: 'Utilisateurs',        icon: Users,    count: counts.users },
        // Rôles & permissions reste volontairement en mock (cf. app/admin/roles/page.tsx) : 2 rôles fixes.
        { href: '/admin/roles',        label: 'Rôles & permissions', icon: Settings, count: 2 },
      ],
    },
    {
      group: 'Configuration Actes',
      items: [
        { href: '/admin/prestations',    label: 'Prestations',    icon: Heart,           count: counts.prestations },
        { href: '/admin/categories',     label: 'Catégories',     icon: Filter,          count: counts.prestationCategories },
      ],
    },
    {
      group: 'Configuration Suivi',
      items: [
        { href: '/admin/accompagnement', label: 'Accompagnement', icon: HeartHandshake,  count: counts.mesureThemes },
        { href: '/admin/mesures',        label: 'Mesures',        icon: ClipboardList,   count: counts.mesures },
        { href: '/admin/mesure-statuts', label: 'Statuts de mesure', icon: ListChecks,   count: counts.mesureStatuts },
        { href: '/admin/types-maraude',  label: 'Types de maraude', icon: Map,           count: counts.typesMaraude },
      ],
    },
    {
      group: 'Configuration Personne',
      items: [
        { href: '/admin/tranches-age',          label: "Tranches d'âge",       icon: Users2,  count: counts.tranchesAge },
        { href: '/admin/situations-familiales', label: 'Situations familiales', icon: Users2, count: counts.situationsFamiliales },
        { href: '/admin/logements',             label: 'Logements',            icon: Home,    count: counts.logements },
        { href: '/admin/ressources-financieres', label: 'Ressources financières', icon: Wallet, count: counts.ressourcesFinancieres },
      ],
    },
    {
      group: 'Terrain',
      items: [
        { href: '/admin/zones', label: 'Zones', icon: MapPin, count: counts.zones },
      ],
    },
    {
      group: 'Système',
      items: [
        { href: '/admin/journal', label: 'Journal', icon: FileText, count: null },
      ],
    },
  ]
}

export function AdminShell({ counts, children }: { counts: AdminCounts; children: React.ReactNode }) {
  const pathname = usePathname()
  const [navOpen, setNavOpen] = useState(false)
  const RAIL = buildRail(counts)
  const currentItem = RAIL.flatMap(g => g.items).find(item => item.href === pathname)

  return (
    <div
      className="fixed left-0 right-0 bottom-0 z-30 flex flex-col bg-(--color-bg)"
      style={{ top: '3.5rem' }}
    >
      {/* ── Barre mobile (burger + titre) ────────────────────────── */}
      <div className="md:hidden h-12 shrink-0 bg-(--color-surface) border-b border-(--color-border) flex items-center px-3 gap-3">
        <button
          onClick={() => setNavOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-(--color-text-muted) hover:bg-(--color-surface-alt) transition-colors cursor-pointer shrink-0"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} />
        </button>
        <span className="text-[15px] font-semibold text-(--color-text) truncate">
          {currentItem?.label ?? 'Administration'}
        </span>
      </div>

      {/* ── Corps (rail + contenu) ────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 relative">

        {/* Backdrop mobile */}
        {navOpen && (
          <div
            className="absolute inset-0 bg-black/40 z-20 md:hidden"
            onClick={() => setNavOpen(false)}
          />
        )}

        {/* Rail gauche */}
        <aside
          className={cn(
            'absolute md:relative top-0 left-0 h-full w-60 shrink-0',
            'bg-(--color-surface) border-r border-(--color-border)',
            'flex flex-col overflow-y-auto z-30',
            'transition-transform duration-200 ease-in-out',
            navOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          )}
        >
          {/* Bouton fermeture — mobile uniquement */}
          <div className="md:hidden flex items-center justify-between px-3 pt-3 pb-1">
            <span className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide px-1">
              Menu admin
            </span>
            <button
              onClick={() => setNavOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-(--color-text-faint) hover:bg-(--color-surface-alt) transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Retour à l'accueil */}
          <div className="px-2 pt-3 pb-2">
            <Link
              href="/"
              onClick={() => setNavOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-[13px] font-medium text-(--color-text-muted) hover:bg-(--color-surface-alt) hover:text-(--color-text) transition-colors no-underline"
            >
              <LayoutDashboard size={15} className="shrink-0" />
              Retour à l&apos;accueil
            </Link>
          </div>

          <div className="mx-4 h-px bg-(--color-border)" />

          <div className="px-4 pt-3 pb-2 text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
            Administration
          </div>

          <nav className="px-2 flex flex-col gap-3.5 pb-4">
            {RAIL.map(({ group, items }) => (
              <div key={group}>
                <div className="px-2.5 pb-1.5 pt-0.5 text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wide opacity-70">
                  {group}
                </div>
                <div className="flex flex-col gap-0.5">
                  {items.map(({ href, label, icon: Icon, count }) => {
                    const active = pathname === href
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setNavOpen(false)}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] no-underline transition-colors',
                          active
                            ? 'bg-(--color-primary-soft) text-(--color-primary) font-semibold'
                            : 'text-(--color-text) font-medium hover:bg-(--color-surface-alt)',
                        )}
                      >
                        <Icon size={15} className="shrink-0" />
                        <span className="flex-1">{label}</span>
                        {count != null && (
                          <span className={cn(
                            'text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums',
                            active
                              ? 'text-(--color-primary) bg-(--color-surface)'
                              : 'text-(--color-text-faint) bg-(--color-surface-alt)',
                          )}>
                            {count}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-auto px-4 pb-4 text-[11px] text-(--color-text-faint) leading-tight">
            v1.4.2 · admin@vigies
          </div>
        </aside>

        {/* Zone de contenu */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden relative">
          {children}
        </div>
      </div>
    </div>
  )
}
