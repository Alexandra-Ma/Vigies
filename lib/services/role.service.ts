import { prisma } from '@/lib/prisma'

export async function listRoles() {
  return prisma.role.findMany({ orderBy: { created_at: 'asc' } })
}
