'use client'

import { useEffect } from 'react'
import { RotateCw, ServerCrash } from 'lucide-react'
import { ErrorPage } from '@/components/errors/ErrorPage'
import { Button } from '@/components/ui/Button'

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <ErrorPage
      code="500"
      title="Une erreur est survenue"
      description="Quelque chose s'est mal passé de notre côté. Réessayez ou revenez à l'accueil."
      icon={<ServerCrash size={32} />}
      tone="danger"
      action={
        <Button variant="primary" size="md" icon={<RotateCw size={14} />} onClick={() => unstable_retry()}>
          Réessayer
        </Button>
      }
    />
  )
}
