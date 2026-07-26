import { SearchX } from 'lucide-react'
import { ErrorPage } from '@/components/errors/ErrorPage'

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Page introuvable"
      description="La page que vous recherchez n'existe pas ou a été déplacée."
      icon={<SearchX size={32} />}
    />
  )
}
