import Link from 'next/link'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

type Tone = 'neutral' | 'warning' | 'danger'

const TONE_STYLES: Record<Tone, string> = {
  neutral: 'bg-(--color-surface-alt) text-(--color-text-faint)',
  warning: 'bg-(--color-warning-soft) text-(--color-warning)',
  danger: 'bg-(--color-danger-soft) text-(--color-danger)',
}

interface ErrorPageProps {
  code: string
  title: string
  description: string
  icon: ReactNode
  tone?: Tone
  action?: ReactNode
}

export function ErrorPage({ code, title, description, icon, tone = 'neutral', action }: ErrorPageProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <div className={cn('flex h-20 w-20 items-center justify-center rounded-3xl', TONE_STYLES[tone])}>
        {icon}
      </div>
      <div className="space-y-1.5">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-(--color-text-faint)">
          Erreur {code}
        </p>
        <h1 className="text-xl font-bold text-(--color-text)">{title}</h1>
        <p className="mx-auto max-w-sm text-[13px] text-(--color-text-muted)">{description}</p>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
        {action}
        <Link href="/">
          <Button variant={action ? 'secondary' : 'primary'} size="md">
            Retour à l&apos;accueil
          </Button>
        </Link>
      </div>
    </div>
  )
}
