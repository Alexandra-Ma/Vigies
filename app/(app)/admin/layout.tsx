import { AdminShell } from './AdminShell'
import { requireAdmin } from '@/lib/auth/dal'
import { getAdminCounts } from '@/lib/services/admin-counts.service'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  const counts = await getAdminCounts()
  return <AdminShell counts={counts}>{children}</AdminShell>
}
