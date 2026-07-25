import { BackLink } from '@/components/ui/BackLink'
import { NouvelleMaraudeForm, type AgentOption } from '@/components/maraude/NouvelleMaraudeForm'
import { listUsers } from '@/lib/services/user.service'

export default async function NouvelleMaraudePage() {
  const users = await listUsers()
  const agents: AgentOption[] = users
    .filter((u) => u.statut === 'ACTIVE')
    .map((u) => ({ id: u.id, label: `${u.prenom} ${u.nom[0] ?? ''}.`.trim() }))

  return (
    <>
      <BackLink href="/" className="mb-6">Tableau de bord</BackLink>

      <div className="mb-5 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-(--color-text) tracking-tight">Nouvelle maraude</h1>
        <p className="text-sm text-(--color-text-muted) mt-1">Configuration avant le départ</p>
      </div>

      <NouvelleMaraudeForm agents={agents} />
    </>
  )
}
