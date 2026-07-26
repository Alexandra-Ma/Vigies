import { ShieldAlert } from 'lucide-react'
import { ErrorPage } from '@/components/errors/ErrorPage'

export default function Forbidden() {
  return (
    <ErrorPage
      code="403"
      title="Accès refusé"
      description="Vous n'avez pas les droits nécessaires pour accéder à cette page."
      icon={<ShieldAlert size={32} />}
      tone="danger"
    />
  )
}
