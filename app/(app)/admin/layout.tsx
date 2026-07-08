import { AdminShell } from './AdminShell'
import { requireAdmin } from '@/lib/auth/dal'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return <AdminShell>{children}</AdminShell>
}
