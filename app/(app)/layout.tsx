import { TopBar } from '@/components/layout/TopBar'
import { DevResetButton } from '@/components/dev/DevResetButton'
import { requireUser } from '@/lib/auth/dal'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireUser()
  const isAdmin = role.key === 'ADMINISTRATEUR'

  return (
    <>
      <TopBar user={{ nom: user.nom, prenom: user.prenom, email: user.email, isAdmin }} />
      <main className="flex-1 min-h-0 overflow-auto">
        <div className="max-w-6xl mx-auto px-4 py-5 sm:px-6 sm:py-8 w-full">
          {children}
        </div>
      </main>
      {process.env.NODE_ENV !== 'production' && isAdmin && <DevResetButton />}
    </>
  )
}
