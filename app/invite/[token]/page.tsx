import { MapPin } from 'lucide-react'
import * as AuthService from '@/lib/services/auth.service'
import { SetPasswordForm } from './SetPasswordForm'

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const invitation = await AuthService.getInvitationByToken(token)

  return (
    <div className="min-h-full flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded-lg bg-(--color-primary) flex items-center justify-center">
            <MapPin size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-(--color-text)">Vigies</span>
        </div>

        {!invitation ? (
          <div className="bg-(--color-surface) border border-(--color-border) rounded-2xl p-6 text-center">
            <h1 className="text-lg font-bold text-(--color-text) mb-2">Lien invalide ou expiré</h1>
            <p className="text-[13px] text-(--color-text-muted)">
              Ce lien d&apos;invitation n&apos;est plus valide. Demandez à un administrateur de vous en renvoyer un.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-lg font-bold text-(--color-text) mb-4 text-center">
              Bonjour {invitation.utilisateur.prenom}, définissez votre mot de passe
            </h1>
            <SetPasswordForm token={token} />
          </>
        )}
      </div>
    </div>
  )
}
