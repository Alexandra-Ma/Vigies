'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Users, Settings, Heart, Filter, FileText } from 'lucide-react'
import { ADMIN_USERS, ADMIN_PRESTATIONS, PRESTA_CATEGORIES, ADMIN_ROLES } from '@/lib/admin-data'

const RAIL = [
  {
    group: 'Comptes',
    items: [
      { href: '/admin/utilisateurs', label: 'Utilisateurs',       icon: Users,    count: ADMIN_USERS.length },
      { href: '/admin/roles',        label: 'Rôles & permissions', icon: Settings, count: ADMIN_ROLES.length },
    ],
  },
  {
    group: 'Configuration',
    items: [
      { href: '/admin/prestations', label: 'Prestations', icon: Heart,  count: ADMIN_PRESTATIONS.length },
      { href: '/admin/categories',  label: 'Catégories',  icon: Filter, count: PRESTA_CATEGORIES.length },
    ],
  },
  {
    group: 'Système',
    items: [
      { href: '/admin/journal', label: 'Journal', icon: FileText, count: null },
    ],
  },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="fixed left-0 right-0 bottom-0 z-30 flex bg-(--color-bg)" style={{ top: '3.5rem' }}>
      {/* Left rail */}
      <aside className="w-60 shrink-0 bg-(--color-surface) border-r border-(--color-border) flex flex-col overflow-y-auto">
        <div className="px-4 pt-5 pb-2 text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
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
                      className={[
                        'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] no-underline transition-colors',
                        active
                          ? 'bg-(--color-primary-soft) text-(--color-primary) font-semibold'
                          : 'text-(--color-text) font-medium hover:bg-(--color-surface-alt)',
                      ].join(' ')}
                    >
                      <Icon size={15} className="shrink-0" />
                      <span className="flex-1">{label}</span>
                      {count != null && (
                        <span className={[
                          'text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums',
                          active
                            ? 'text-(--color-primary) bg-(--color-surface)'
                            : 'text-(--color-text-faint) bg-(--color-surface-alt)',
                        ].join(' ')}>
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

      {/* Content area — relative so drawers/dialogs can use absolute positioning */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden relative">
        {children}
      </div>
    </div>
  )
}
