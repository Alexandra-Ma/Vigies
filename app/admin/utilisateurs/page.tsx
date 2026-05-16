'use client'
import { useState, useMemo } from 'react'
import { Search, UserPlus, X, Check, Mail, RefreshCw, MoreVertical } from 'lucide-react'
import { ADMIN_ROLES, ADMIN_USERS } from '@/lib/admin-data'
import { cn } from '@/lib/utils'

type User = typeof ADMIN_USERS[number] & Record<string, unknown>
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

function Switch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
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

function UserDrawer({ user, onClose, onSave }: {
  user: User | null
  onClose: () => void
  onSave: (u: User) => void
}) {
  const isNew = !user
  const [form, setForm] = useState<User>(
    user ?? { id: '', initials: '', nom: '', email: '', role: 'maraudeur', active: true, last: 'Jamais', maraudes: 0 }
  )
  const [resetSent, setResetSent] = useState(false)
  const update = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))
  const canSave = form.nom.trim() && form.email.trim()

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-[440px] bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvel utilisateur' : 'Modifier l\'utilisateur'}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">
              {isNew ? 'Inviter un membre' : form.nom}
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Nom complet</label>
            <input
              value={form.nom}
              onChange={e => update('nom', e.target.value)}
              placeholder="Prénom Nom"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Email</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Servira d'identifiant de connexion</div>
            <input
              value={form.email}
              onChange={e => update('email', e.target.value)}
              placeholder="prenom.nom@asso.fr"
              type="email"
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Rôle</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Définit les permissions de l'utilisateur</div>
            <div className="flex flex-col gap-1.5">
              {ADMIN_ROLES.map(r => (
                <label
                  key={r.id}
                  className={cn(
                    'flex items-start gap-3 p-2.5 rounded-xl cursor-pointer border transition-colors',
                    form.role === r.id
                      ? 'border-(--color-primary) bg-(--color-primary-soft)'
                      : 'border-(--color-border) bg-(--color-surface)',
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    checked={form.role === r.id}
                    onChange={() => update('role', r.id)}
                    className="mt-0.5 accent-(--color-primary)"
                  />
                  <div className="flex-1">
                    <div className="text-[14px] font-semibold text-(--color-text)">{r.label}</div>
                    <div className="text-[12px] text-(--color-text-muted) mt-0.5 leading-snug">{r.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {!isNew && (
            <>
              <div className="h-px bg-(--color-border)" />
              <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
                Mot de passe &amp; sécurité
              </div>
              <div className="bg-(--color-surface) rounded-xl border border-(--color-border) overflow-hidden">
                <button
                  onClick={() => setResetSent(true)}
                  disabled={resetSent}
                  className={cn(
                    'w-full px-4 py-3 flex items-center gap-3 border-b border-(--color-border) text-left transition-colors',
                    resetSent ? 'cursor-default' : 'hover:bg-(--color-surface-alt) cursor-pointer',
                    'bg-transparent border-0 border-b border-solid border-(--color-border)',
                  )}
                  style={{ borderBottom: `1px solid var(--color-border)` }}
                >
                  <Mail size={16} className={resetSent ? 'text-(--color-success)' : 'text-(--color-primary)'} />
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold text-(--color-text)">
                      {resetSent ? `Email envoyé à ${form.email}` : 'Envoyer un lien de réinitialisation'}
                    </div>
                    <div className="text-[11px] text-(--color-text-muted) mt-0.5">
                      {resetSent ? 'Valide 24h' : "L'utilisateur reçoit un mail pour définir son mot de passe"}
                    </div>
                  </div>
                  {resetSent && <Check size={15} className="text-(--color-success) shrink-0" />}
                </button>
                <div className="px-4 py-3 flex items-center gap-3">
                  <RefreshCw size={16} className="text-(--color-text-muted) shrink-0" />
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold text-(--color-text)">Forcer la déconnexion</div>
                    <div className="text-[11px] text-(--color-text-muted) mt-0.5">Invalide toutes les sessions actives</div>
                  </div>
                  <button className="px-3 h-8 rounded-lg text-[12px] font-semibold text-(--color-text) bg-(--color-surface-alt) border-none cursor-pointer hover:bg-(--color-border) transition-colors">
                    Déconnecter
                  </button>
                </div>
              </div>

              <div className={cn(
                'p-3 rounded-xl border flex items-center gap-3',
                form.active
                  ? 'bg-(--color-bg) border-(--color-border)'
                  : 'bg-(--color-danger-soft) border-(--color-danger)',
              )}>
                <div className="flex-1">
                  <div className={cn('text-[13px] font-semibold', form.active ? 'text-(--color-text)' : 'text-(--color-danger)')}>
                    {form.active ? 'Compte actif' : 'Compte désactivé'}
                  </div>
                  <div className="text-[12px] text-(--color-text-muted) mt-0.5">
                    {form.active ? "L'utilisateur peut se connecter" : 'Connexion bloquée — historique conservé'}
                  </div>
                </div>
                <Switch value={form.active} onChange={v => update('active', v)} />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">
            Annuler
          </button>
          <button
            onClick={() => canSave && onSave(form)}
            disabled={!canSave}
            className={cn(
              'flex-[2] h-10 rounded-xl border-none text-sm font-bold transition-colors inline-flex items-center justify-center gap-1.5',
              canSave
                ? 'bg-(--color-primary) text-(--color-on-primary) cursor-pointer hover:bg-(--color-primary-hover)'
                : 'bg-(--color-surface-alt) text-(--color-text-faint) cursor-not-allowed',
            )}
          >
            {isNew ? <><UserPlus size={15} />Envoyer l'invitation</> : <><Check size={15} />Enregistrer</>}
          </button>
        </div>
      </div>
    </>
  )
}

export default function UtilisateursPage() {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showInactive, setShowInactive] = useState(false)
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [users, setUsers] = useState<User[]>(ADMIN_USERS as unknown as User[])

  const filtered = useMemo(() => users.filter(u => {
    if (!showInactive && !u.active) return false
    if (roleFilter !== 'all' && u.role !== roleFilter) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return u.nom.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  }), [users, query, roleFilter, showInactive])

  const saveUser = (u: User) => {
    if (u.id) {
      setUsers(prev => prev.map(x => x.id === u.id ? u : x))
    } else {
      const initials = u.nom.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()
      setUsers(prev => [{ ...u, id: 'u' + Date.now(), initials, last: 'Jamais', maraudes: 0 }, ...prev])
    }
    setEditing(null)
  }

  const toggleActive = (u: User) => setUsers(prev => prev.map(x => x.id === u.id ? { ...x, active: !x.active } : x))

  const editingUser = editing === 'new' ? null : editing

  return (
    <>
      {/* Page header */}
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Utilisateurs</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {users.filter(u => u.active).length} actifs · {users.length} total
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setEditing('new')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-(--color-primary) text-(--color-on-primary) text-[13px] font-bold border-none cursor-pointer hover:bg-(--color-primary-hover) transition-colors"
          >
            <UserPlus size={15} />Inviter un utilisateur
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2.5 items-center mt-3.5 flex-wrap">
          <div className="relative flex-1 min-w-[240px] max-w-[360px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted)" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Recherche nom, email…"
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
            />
          </div>
          <div className="flex bg-(--color-surface-alt) rounded-lg p-0.5 gap-0.5 flex-wrap">
            {[{ id: 'all', label: 'Tous' }, ...ADMIN_ROLES.map(r => ({ id: r.id, label: r.label }))].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setRoleFilter(id)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-[12px] font-semibold border-none cursor-pointer transition-colors whitespace-nowrap',
                  roleFilter === id
                    ? 'bg-(--color-surface) text-(--color-text) shadow-sm'
                    : 'bg-transparent text-(--color-text-muted) hover:text-(--color-text)',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-[12px] text-(--color-text-muted) cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={e => setShowInactive(e.target.checked)}
              className="accent-(--color-primary)"
            />
            Afficher comptes désactivés
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {/* Table header */}
        <div
          className="grid gap-3.5 px-7 py-2.5 text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide border-b border-(--color-border) bg-(--color-bg) sticky top-0 z-[1]"
          style={{ gridTemplateColumns: '46px 1.8fr 1.6fr 1.2fr 0.7fr 70px 80px' }}
        >
          <div />
          <div>Utilisateur</div>
          <div>Email</div>
          <div>Rôle</div>
          <div className="text-right">Maraudes</div>
          <div>Statut</div>
          <div />
        </div>

        {filtered.map(u => (
          <div
            key={u.id}
            className="grid gap-3.5 px-7 py-3.5 items-center border-b border-(--color-border) cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
            style={{
              gridTemplateColumns: '46px 1.8fr 1.6fr 1.2fr 0.7fr 70px 80px',
              opacity: u.active ? 1 : 0.55,
            }}
            onClick={() => setEditing(u)}
          >
            {/* Avatar */}
            <div className="w-[34px] h-[34px] rounded-[10px] bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[12px]">
              {u.initials}
            </div>
            {/* Name */}
            <div>
              <div className="text-[14px] font-semibold text-(--color-text)">{u.nom}</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">Dernière connexion : {u.last}</div>
            </div>
            {/* Email */}
            <div className="text-[13px] text-(--color-text-muted) font-mono truncate">{u.email}</div>
            {/* Role */}
            <div><RolePill roleId={u.role} small /></div>
            {/* Maraudes */}
            <div className="text-right text-[14px] font-bold text-(--color-text) tabular-nums">{u.maraudes || '—'}</div>
            {/* Status */}
            <div className="flex items-center gap-1 text-[11px] font-bold tracking-wide whitespace-nowrap">
              <span className={cn('w-1.5 h-1.5 rounded-full', u.active ? 'bg-(--color-success)' : 'bg-(--color-text-faint)')} />
              <span className={u.active ? 'text-(--color-success)' : 'text-(--color-text-faint)'}>
                {u.active ? 'ACTIF' : 'INACTIF'}
              </span>
            </div>
            {/* Actions */}
            <div className="flex gap-1 justify-end" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => toggleActive(u)}
                title={u.active ? 'Désactiver' : 'Réactiver'}
                className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
              >
                {u.active ? <X size={14} /> : <Check size={14} />}
              </button>
              <button
                onClick={() => setEditing(u)}
                title="Éditer"
                className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
              >
                <MoreVertical size={14} />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">
            Aucun utilisateur ne correspond aux filtres.
          </div>
        )}
      </div>

      {editing !== null && (
        <UserDrawer
          user={editingUser}
          onClose={() => setEditing(null)}
          onSave={saveUser}
        />
      )}
    </>
  )
}
