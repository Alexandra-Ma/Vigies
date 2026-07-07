import { Lock } from 'lucide-react'
import { ErrorPage } from '@/components/errors/ErrorPage'

export default function Unauthorized() {
  return (
    <ErrorPage
      code="401"
      title="Authentification requise"
      description="Vous devez être connecté·e pour accéder à cette page."
      icon={<Lock size={32} />}
      tone="warning"
    />
  )
}
