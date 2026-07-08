'use client'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { Search, UserPlus, X, Check, Mail, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

type RoleDTO = { id: string; key: string; label: string; description: string | null }
type UtilisateurStatut = 'PENDING' | 'ACTIVE' | 'DISABLED'
type UserDTO = {
  id: string
  nom: string
  prenom: string
  email: string
  statut: UtilisateurStatut
  last_login_at: string | null
  role: RoleDTO
}

function initialsOf(u: Pick<UserDTO, 'nom' | 'prenom'>) {
  return `${u.prenom[0] ?? ''}${u.nom[0] ?? ''}`.toUpperCase()
}

function RolePill({ role, small = false }: { role: RoleDTO; small?: boolean }) {
  const isAdmin = role.key === 'ADMINISTRATEUR'
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap',
      small ? 'px-1.5 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[12px]',
      isAdmin ? 'bg-(--color-danger-soft) text-(--color-danger)' : 'bg-(--color-primary-soft) text-(--color-primary)',
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
      {role.label}
    </span>
  )
}

function StatutBadge({ statut }: { statut: UtilisateurStatut }) {
  const config = {
    ACTIVE: { label: 'ACTIF', color: 'bg-(--color-success)', text: 'text-(--color-success)' },
    PENDING: { label: 'EN ATTENTE', color: 'bg-(--color-warning)', text: 'text-(--color-warning)' },
    DISABLED: { label: 'INACTIF', color: 'bg-(--color-text-faint)', text: 'text-(--color-text-faint)' },
  }[statut]
  return (
    <div className="flex items-center gap-1 text-[11px] font-bold tracking-wide whitespace-nowrap">
      <span className={cn('w-1.5 h-1.5 rounded-full', config.color)} />
      <span className={config.text}>{config.label}</span>
    </div>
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

type DrawerForm = { nom: string; prenom: string; email: string; role_id: string }

function UserDrawer({ user, roles, onClose, onCreate, onUpdate }: {
  user: UserDTO | null
  roles: RoleDTO[]
  onClose: () => void
  onCreate: (data: DrawerForm) => Promise<string | null>
  onUpdate: (id: string, data: { nom: string; prenom: string; role_id: string; statut: 'ACTIVE' | 'DISABLED' }) => Promise<string | null>
}) {
  const isNew = !user
  const [form, setForm] = useState<DrawerForm>(
    user
      ? { nom: user.nom, prenom: user.prenom, email: user.email, role_id: user.role.id }
      : { nom: '', prenom: '', email: '', role_id: roles[0]?.id ?? '' }
  )
  const [active, setActive] = useState(user ? user.statut !== 'DISABLED' : true)
  const [resetSent, setResetSent] = useState(false)
  const [disconnected, setDisconnected] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = (k: keyof DrawerForm, v: string) => setForm(f => ({ ...f, [k]: v }))
  const canSave = form.nom.trim() && form.prenom.trim() && form.email.trim() && form.role_id

  async function handleSave() {
    if (!canSave) return
    setSaving(true)
    setError(null)
    const err = isNew
      ? await onCreate(form)
      : await onUpdate(user.id, { nom: form.nom, prenom: form.prenom, role_id: form.role_id, statut: active ? 'ACTIVE' : 'DISABLED' })
    setSaving(false)
    if (err) setError(err)
    else onClose()
  }

  async function handleResetPassword() {
    if (!user) return
    const res = await fetch(`/api/users/${user.id}/reset-password`, { method: 'POST' })
    if (res.ok) setResetSent(true)
  }

  async function handleForceLogout() {
    if (!user) return
    const res = await fetch(`/api/users/${user.id}/sessions`, { method: 'DELETE' })
    if (res.ok) setDisconnected(true)
  }

  return (
    <>
      <div className="absolute inset-0 bg-black/40 z-10" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-[440px] bg-(--color-bg) z-20 flex flex-col shadow-[-12px_0_40px_rgba(0,0,0,0.15)]">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-(--color-border) bg-(--color-surface) flex items-center gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide">
              {isNew ? 'Nouvel utilisateur' : "Modifier l'utilisateur"}
            </div>
            <div className="text-[18px] font-bold text-(--color-text) mt-0.5">
              {isNew ? 'Inviter un membre' : `${form.prenom} ${form.nom}`}
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer border-none bg-transparent">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-(--color-text)">Prénom</label>
              <input
                value={form.prenom}
                onChange={e => update('prenom', e.target.value)}
                placeholder="Prénom"
                className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
              />
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-(--color-text)">Nom</label>
              <input
                value={form.nom}
                onChange={e => update('nom', e.target.value)}
                placeholder="Nom"
                className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Email</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Servira d'identifiant de connexion</div>
            <input
              value={form.email}
              onChange={e => update('email', e.target.value)}
              placeholder="prenom.nom@asso.fr"
              type="email"
              disabled={!isNew}
              className="h-10 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm outline-none focus:border-(--color-primary) transition-colors disabled:opacity-50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-(--color-text)">Rôle</label>
            <div className="text-[11px] text-(--color-text-muted) -mt-1">Définit les permissions de l'utilisateur</div>
            <div className="flex flex-col gap-1.5">
              {roles.map(r => (
                <label
                  key={r.id}
                  className={cn(
                    'flex items-start gap-3 p-2.5 rounded-xl cursor-pointer border transition-colors',
                    form.role_id === r.id
                      ? 'border-(--color-primary) bg-(--color-primary-soft)'
                      : 'border-(--color-border) bg-(--color-surface)',
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    checked={form.role_id === r.id}
                    onChange={() => update('role_id', r.id)}
                    className="mt-0.5 accent-(--color-primary)"
                  />
                  <div className="flex-1">
                    <div className="text-[14px] font-semibold text-(--color-text)">{r.label}</div>
                    {r.description && (
                      <div className="text-[12px] text-(--color-text-muted) mt-0.5 leading-snug">{r.description}</div>
                    )}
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
                  onClick={handleResetPassword}
                  disabled={resetSent}
                  className={cn(
                    'w-full px-4 py-3 flex items-center gap-3 border-0 border-b border-solid border-(--color-border) text-left transition-colors bg-transparent',
                    resetSent ? 'cursor-default' : 'hover:bg-(--color-surface-alt) cursor-pointer',
                  )}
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
                    <div className="text-[11px] text-(--color-text-muted) mt-0.5">
                      {disconnected ? 'Sessions invalidées' : 'Invalide toutes les sessions actives'}
                    </div>
                  </div>
                  <button
                    onClick={handleForceLogout}
                    disabled={disconnected}
                    className="px-3 h-8 rounded-lg text-[12px] font-semibold text-(--color-text) bg-(--color-surface-alt) border-none cursor-pointer hover:bg-(--color-border) transition-colors disabled:opacity-50 disabled:cursor-default"
                  >
                    {disconnected ? 'Déconnecté' : 'Déconnecter'}
                  </button>
                </div>
              </div>

              <div className={cn(
                'p-3 rounded-xl border flex items-center gap-3',
                active ? 'bg-(--color-bg) border-(--color-border)' : 'bg-(--color-danger-soft) border-(--color-danger)',
              )}>
                <div className="flex-1">
                  <div className={cn('text-[13px] font-semibold', active ? 'text-(--color-text)' : 'text-(--color-danger)')}>
                    {active ? 'Compte actif' : 'Compte désactivé'}
                  </div>
                  <div className="text-[12px] text-(--color-text-muted) mt-0.5">
                    {active ? "L'utilisateur peut se connecter" : 'Connexion bloquée — historique conservé'}
                  </div>
                </div>
                <Switch value={active} onChange={setActive} />
              </div>
            </>
          )}

          {error && <p className="text-[13px] text-(--color-danger)">{error}</p>}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-(--color-border) bg-(--color-surface) flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-(--color-border) bg-(--color-surface) text-(--color-text) text-sm font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors">
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave || saving}
            className={cn(
              'flex-[2] h-10 rounded-xl border-none text-sm font-bold transition-colors inline-flex items-center justify-center gap-1.5',
              canSave && !saving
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
  const [editing, setEditing] = useState<UserDTO | 'new' | null>(null)
  const [users, setUsers] = useState<UserDTO[]>([])
  const [roles, setRoles] = useState<RoleDTO[]>([])
  const [loading, setLoading] = useState(true)

  const loadUsers = useCallback(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers).catch(() => setUsers([]))
  }, [])

  useEffect(() => {
    Promise.all([
      fetch('/api/users').then(r => r.json()),
      fetch('/api/roles').then(r => r.json()),
    ])
      .then(([u, r]) => { setUsers(u); setRoles(r) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => users.filter(u => {
    if (!showInactive && u.statut === 'DISABLED') return false
    if (roleFilter !== 'all' && u.role.id !== roleFilter) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return `${u.prenom} ${u.nom}`.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  }), [users, query, roleFilter, showInactive])

  async function createUser(data: DrawerForm): Promise<string | null> {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => null)
      return body?.error ?? 'Une erreur est survenue'
    }
    loadUsers()
    return null
  }

  async function updateUser(id: string, data: { nom: string; prenom: string; role_id: string; statut: 'ACTIVE' | 'DISABLED' }): Promise<string | null> {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => null)
      return body?.error ?? 'Une erreur est survenue'
    }
    loadUsers()
    return null
  }

  async function toggleActive(u: UserDTO) {
    const nextStatut = u.statut === 'DISABLED' ? 'ACTIVE' : 'DISABLED'
    await fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut: nextStatut }),
    })
    loadUsers()
  }

  const editingUser = editing === 'new' ? null : editing

  return (
    <>
      {/* Page header */}
      <div className="px-7 pt-5 pb-4 bg-(--color-surface) border-b border-(--color-border) shrink-0">
        <div className="flex items-baseline gap-3.5">
          <h1 className="text-[22px] font-bold text-(--color-text) tracking-tight m-0">Utilisateurs</h1>
          <span className="text-[13px] text-(--color-text-muted)">
            {users.filter(u => u.statut !== 'DISABLED').length} actifs · {users.length} total
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setEditing('new')}
            disabled={roles.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-(--color-primary) text-(--color-on-primary) text-[13px] font-bold border-none cursor-pointer hover:bg-(--color-primary-hover) transition-colors disabled:opacity-50"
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
            {[{ id: 'all', label: 'Tous' }, ...roles.map(r => ({ id: r.id, label: r.label }))].map(({ id, label }) => (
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
          style={{ gridTemplateColumns: '46px 1.8fr 1.6fr 1.2fr 90px' }}
        >
          <div />
          <div>Utilisateur</div>
          <div>Email</div>
          <div>Rôle</div>
          <div>Statut</div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">Chargement…</div>
        ) : filtered.map(u => (
          <div
            key={u.id}
            className="grid gap-3.5 px-7 py-3.5 items-center border-b border-(--color-border) cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
            style={{
              gridTemplateColumns: '46px 1.8fr 1.6fr 1.2fr 90px',
              opacity: u.statut === 'DISABLED' ? 0.55 : 1,
            }}
            onClick={() => setEditing(u)}
          >
            {/* Avatar */}
            <div className="w-[34px] h-[34px] rounded-[10px] bg-(--color-primary-soft) text-(--color-primary) flex items-center justify-center font-bold text-[12px]">
              {initialsOf(u)}
            </div>
            {/* Name */}
            <div>
              <div className="text-[14px] font-semibold text-(--color-text)">{u.prenom} {u.nom}</div>
              <div className="text-[11px] text-(--color-text-muted) mt-0.5">
                Dernière connexion : {u.last_login_at ? new Date(u.last_login_at).toLocaleString('fr-FR') : 'Jamais'}
              </div>
            </div>
            {/* Email */}
            <div className="text-[13px] text-(--color-text-muted) font-mono truncate">{u.email}</div>
            {/* Role */}
            <div><RolePill role={u.role} small /></div>
            {/* Status + toggle */}
            <div className="flex items-center gap-2 justify-end" onClick={e => e.stopPropagation()}>
              <StatutBadge statut={u.statut} />
              <button
                onClick={() => toggleActive(u)}
                title={u.statut === 'DISABLED' ? 'Réactiver' : 'Désactiver'}
                className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-surface-alt) transition-colors"
              >
                {u.statut === 'DISABLED' ? <Check size={14} /> : <X size={14} />}
              </button>
            </div>
          </div>
        ))}

        {!loading && filtered.length === 0 && (
          <div className="py-16 text-center text-(--color-text-muted) text-[13px]">
            Aucun utilisateur ne correspond aux filtres.
          </div>
        )}
      </div>

      {editing !== null && (
        <UserDrawer
          user={editingUser}
          roles={roles}
          onClose={() => setEditing(null)}
          onCreate={createUser}
          onUpdate={updateUser}
        />
      )}
    </>
  )
}
