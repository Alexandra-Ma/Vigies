'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, MapPin, Building2, Users, BarChart3, Cloud, FolderHeart } from 'lucide-react'

const NAV = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/maraudes', label: 'Maraudes', icon: MapPin },
  { href: '/suivis', label: 'Suivis', icon: FolderHeart },
  { href: '/accueil', label: 'Centre actif', icon: Building2 },
  { href: '/personnes', label: 'Personnes', icon: Users },
  { href: '/statistiques', label: 'Statistiques', icon: BarChart3 },
]

export function TopBar() {
  const pathname = usePathname()

  return (
    <header className="h-14 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center px-4 md:px-6 gap-3 md:gap-6 shrink-0 sticky top-0 z-40">
      {/* Wordmark */}
      <Link href="/" className="flex items-center gap-2 text-[var(--color-text)] no-underline shrink-0">
        <div className="w-7 h-7 rounded-lg bg-[var(--color-primary)] flex items-center justify-center">
          <MapPin size={14} className="text-white" />
        </div>
        <span className="font-bold text-base tracking-tight hidden md:inline">Vigies</span>
      </Link>

      {/* Nav */}
      <nav className="flex gap-0.5 md:gap-1 md:ml-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={[
                'flex items-center gap-1.5 px-2.5 md:px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors no-underline',
                active
                  ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-text)]',
              ].join(' ')}
            >
              <Icon size={16} className="shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="flex-1" />

      {/* Sync badge — desktop uniquement */}
      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-(--color-success-soft) text-(--color-success) text-[11px] font-bold tracking-wide">
        <Cloud size={12} />
        SYNCHRO
      </div>

      {/* Agent */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-bold shrink-0">
          LM
        </div>
        <span className="text-[13px] font-semibold text-[var(--color-text)] hidden md:inline">Léna M.</span>
      </div>
    </header>
  )
}
