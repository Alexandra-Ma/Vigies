'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LayoutDashboard, MapPin, Building2, Users, BarChart3, Cloud, FolderHeart, Settings, LogOut } from 'lucide-react'
import { userInitials } from '@/lib/person'
import { logout } from '@/lib/api/auth'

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
      className="w-8 h-8 rounded-lg hidden sm:flex items-center justify-center text-[16px] transition-colors hover:bg-(--color-surface-alt) cursor-pointer shrink-0"
    >
      {theme === 'indigo' ? '🟠' : '🔵'}
    </button>
  )
}

type TopBarUser = { nom: string; prenom: string; email: string; isAdmin?: boolean }

export function TopBar({ user }: { user: TopBarUser }) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const initials = userInitials(user)
  const displayName = `${user.prenom} ${user.nom[0] ?? ''}.`

  async function handleLogout() {
    await logout().catch(() => {})
    router.push('/login')
    router.refresh()
  }

  useEffect(() => {
    if (!menuOpen) return
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [menuOpen])

  return (
    <header className="h-14 bg-(--color-surface) border-b border-(--color-border) flex items-center px-3 md:px-6 gap-2 md:gap-6 shrink-0 sticky top-0 z-40">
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
                'flex items-center gap-1.5 px-2 md:px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors no-underline',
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
      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-(--color-success-soft) text-(--color-success) text-[11px] font-bold tracking-wide shrink-0">
        <Cloud size={12} />
        SYNCHRO
      </div>

      <ThemeToggle />

      {/* Admin — masqué sur très petit écran, réservé aux administrateurs */}
      {user.isAdmin && (
        <Link
          href="/admin"
          className={[
            'hidden sm:flex w-8 h-8 rounded-lg items-center justify-center transition-colors no-underline shrink-0 cursor-pointer',
            pathname.startsWith('/admin')
              ? 'bg-(--color-primary-soft) text-(--color-primary)'
              : 'text-(--color-text-muted) hover:bg-(--color-surface-alt)',
          ].join(' ')}
          title="Administration"
        >
          <Settings size={16} />
        </Link>
      )}

      {/* Agent — menu utilisateur */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(o => !o)}
          className="flex items-center gap-2 cursor-pointer"
          aria-label="Menu utilisateur"
          aria-expanded={menuOpen}
        >
          <div className="w-8 h-8 rounded-full bg-(--color-primary) text-white flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>
          <span className="text-[13px] font-semibold text-(--color-text) hidden md:inline">{displayName}</span>
        </button>

        {menuOpen && (
          <div className="absolute top-full right-0 mt-2 w-52 bg-(--color-surface) border border-(--color-border) rounded-2xl shadow-lg overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-(--color-border)">
              <p className="text-[14px] font-semibold text-(--color-text)">{user.prenom} {user.nom}</p>
              <p className="text-[12px] text-(--color-text-muted)">{user.email}</p>
            </div>

            {user.isAdmin && (
              <>
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-3 text-[13px] font-medium text-(--color-text) hover:bg-(--color-surface-alt) transition-colors no-underline"
                >
                  <Settings size={15} className="text-(--color-text-muted) shrink-0" />
                  Panel admin
                </Link>
                <div className="mx-4 h-px bg-(--color-border)" />
              </>
            )}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-3 text-[13px] font-medium transition-colors cursor-pointer text-left"
              style={{ color: 'var(--color-danger)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-danger-soft)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <LogOut size={15} className="shrink-0" />
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
