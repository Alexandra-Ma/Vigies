'use client'
import { useState, useMemo } from 'react'
import { Plus, AlertTriangle } from 'lucide-react'
import { ADMIN_ROLES, ADMIN_USERS, PERMISSIONS, ROLE_PERMS } from '@/lib/admin-data'
import { cn } from '@/lib/utils'

type RoleColor = 'danger' | 'primary' | 'success' | 'warning' | 'muted'

const ROLE_COLORS: Record<RoleColor, string> = {
  danger:  'bg-(--color-danger-soft) text-(--color-danger)',
  primary: 'bg-(--color-primary-soft) text-(--color-primary)',
  success: 'bg-(--color-success-soft) text-(--color-success)',
  warning: 'bg-(--color-warning-soft) text-(--color-warning)',
  muted:   'bg-(--color-surface-alt) text-(--color-text-muted)',
}

function RolePill({ roleId, small = false }: { roleId: string; small?: boolean }) {
  const role = ADMIN_ROLES.find(r => r.id === roleId) ?? ADMIN_ROLES[2]
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap',
      small ? 'px-1.5 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]',
      ROLE_COLORS[role.color],
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
      {role.label}
    </span>
  )
}

function Switch({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        'w-11 h-6 rounded-full border-none cursor-pointer relative p-0 shrink-0 transition-colors',
        value ? 'bg-(--color-primary)' : 'bg-(--color-border)',
      )}
    >
      <div className={cn(
        'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all',
        value ? 'left-[calc(100%-22px)]' : 'left-0.5',
      )} />
    </button>
  )
}

export default function RolesPage() {
  const [selected, setSelected] = useState('coord')
  const [perms, setPerms] = useState<Record<string, string[]>>(ROLE_PERMS)

  const permsByCat = useMemo(() => {
    const g: Record<string, typeof PERMISSIONS> = {}
    PERMISSIONS.forEach(p => { (g[p.cat] = g[p.cat] || []).push(p) })
    return g
  }, [])

  const activePerms = perms[selected] ?? []

  const togglePerm = (permId: string) => {
    setPerms(prev => {
      const cur = prev[selected] ?? []
      const next = cur.includes(permId) ? cur.filter(x => x !== permId) : [...cur, permId]
      return { ...prev, [selected]: next }
    })
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Bandeau "en construction" */}
      <div className="flex items-center gap-2.5 px-5 py-2.5 bg-(--color-warning-soft) text-(--color-warning) text-[12px] font-semibold border-b border-(--color-border) shrink-0">
        <AlertTriangle size={14} className="shrink-0" />
        Aperçu — ces données sont fictives (mock) et ne sont pas encore connectées à une gestion réelle des permissions.
      </div>

    <div className="flex flex-1 min-h-0 overflow-hidden">
      {/* Roles list */}
      <div className="w-72 border-r border-(--color-border) bg-(--color-bg) flex flex-col overflow-y-auto shrink-0">
        <div className="px-4 pt-5 pb-3 flex items-baseline">
          <h2 className="text-[15px] font-bold text-(--color-text) m-0">Rôles</h2>
          <div className="flex-1" />
          <button className="w-7 h-7 rounded-lg flex items-center justify-center text-(--color-text-muted) border-none bg-(--color-surface-alt) cursor-pointer hover:bg-(--color-border) transition-colors">
            <Plus size={14} />
          </button>
        </div>
        <div className="px-2 pb-4 flex flex-col gap-1.5">
          {ADMIN_ROLES.map(r => {
            const on = selected === r.id
            const userCount = ADMIN_USERS.filter(u => u.role === r.id).length
            const permCount = (perms[r.id] ?? []).length
            return (
              <button
                key={r.id}
                onClick={() => setSelected(r.id)}
                className={cn(
                  'text-left border-none cursor-pointer font-[inherit] px-3 py-3 rounded-xl transition-all',
                  on
                    ? 'bg-(--color-surface) ring-[1.5px] ring-(--color-primary)'
                    : 'bg-transparent hover:bg-(--color-surface)',
                )}
              >
                <RolePill roleId={r.id} small />
                <div className="text-[12px] text-(--color-text-muted) mt-1.5 leading-snug">{r.desc}</div>
                <div className="text-[11px] text-(--color-text-faint) font-semibold mt-2">
                  {permCount} permission{permCount > 1 ? 's' : ''} · {userCount} utilisateur{userCount > 1 ? 's' : ''}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Permissions matrix */}
      <div className="flex-1 overflow-y-auto px-7 py-5">
        <div className="flex items-baseline gap-2.5 mb-5">
          <h2 className="text-[18px] font-bold text-(--color-text) m-0">
            {ADMIN_ROLES.find(r => r.id === selected)?.label}
          </h2>
          <span className="text-[12px] text-(--color-text-muted)">
            {activePerms.length} / {PERMISSIONS.length} permissions actives
          </span>
        </div>

        <div className="flex flex-col gap-4">
          {Object.entries(permsByCat).map(([cat, items]) => (
            <div key={cat}>
              <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-2">
                {cat}
              </div>
              <div className="bg-(--color-surface) rounded-xl border border-(--color-border) overflow-hidden">
                {items.map((p, i) => {
                  const on = activePerms.includes(p.id)
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3',
                        i < items.length - 1 && 'border-b border-(--color-border)',
                      )}
                    >
                      <div className="flex-1 text-[13px] text-(--color-text) font-medium">{p.label}</div>
                      <Switch value={on} onChange={() => togglePerm(p.id)} />
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </div>
  )
}
