'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LayoutDashboard, MapPin, Building2, Users, BarChart3, Cloud, FolderHeart, Settings } from 'lucide-react'

const NAV = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/maraudes', label: 'Maraudes', icon: MapPin },
  { href: '/suivis', label: 'Suivis', icon: FolderHeart },
  { href: '/accueil', label: 'Centre actif', icon: Building2 },
  { href: '/personnes', label: 'Personnes', icon: Users },
  { href: '/statistiques', label: 'Statistiques', icon: BarChart3 },
]

type Theme = 'indigo' | 'amber'

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('indigo')

  useEffect(() => {
    const stored = localStorage.getItem('theme') as Theme | null
    if (stored === 'amber') setTheme('amber')
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'indigo' ? 'amber' : 'indigo'
    setTheme(next)
    localStorage.setItem('theme', next)
    if (next === 'amber') {
      document.documentElement.setAttribute('data-theme', 'amber')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }

  return (
    <button
      onClick={toggle}
      title={theme === 'indigo' ? 'Passer au thème ambre' : 'Passer au thème indigo'}
      className="w-8 h-8 rounded-lg flex items-center justify-center text-[16px] transition-colors hover:bg-(--color-surface-alt) cursor-pointer shrink-0"
    >
      {theme === 'indigo' ? '🟠' : '🔵'}
    </button>
  )
}

export function TopBar() {
  const pathname = usePathname()

  return (
    <header className="h-14 bg-(--color-surface) border-b border-(--color-border) flex items-center px-4 md:px-6 gap-3 md:gap-6 shrink-0 sticky top-0 z-40">
      {/* Wordmark */}
      <Link href="/" className="flex items-center gap-2 text-(--color-text) no-underline shrink-0">
        <div className="w-7 h-7 rounded-lg bg-(--color-primary) flex items-center justify-center">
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
                  ? 'bg-(--color-primary-soft) text-(--color-primary)'
                  : 'text-(--color-text-muted) hover:bg-(--color-surface-alt) hover:text-(--color-text)',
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

      <ThemeToggle />

      {/* Admin */}
      <Link
        href="/admin"
        className={[
          'w-8 h-8 rounded-lg flex items-center justify-center transition-colors no-underline shrink-0',
          pathname.startsWith('/admin')
            ? 'bg-(--color-primary-soft) text-(--color-primary)'
            : 'text-(--color-text-muted) hover:bg-(--color-surface-alt)',
        ].join(' ')}
        title="Administration"
      >
        <Settings size={16} />
      </Link>

      {/* Agent */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-full bg-(--color-primary) text-white flex items-center justify-center text-xs font-bold shrink-0">
          LM
        </div>
        <span className="text-[13px] font-semibold text-(--color-text) hidden md:inline">Léna M.</span>
      </div>
    </header>
  )
}
