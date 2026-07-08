import { TopBar } from '@/components/layout/TopBar'
import { requireUser } from '@/lib/auth/dal'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireUser()

  return (
    <>
      <TopBar user={{ nom: user.nom, prenom: user.prenom, email: user.email, isAdmin: role.key === 'ADMINISTRATEUR' }} />
      <main className="flex-1 min-h-0 overflow-auto">
        <div className="max-w-6xl mx-auto px-4 py-5 sm:px-6 sm:py-8 w-full">
          {children}
        </div>
      </main>
    </>
  )
}
