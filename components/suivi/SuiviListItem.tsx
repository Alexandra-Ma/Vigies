import Link from 'next/link'
import { Users } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { personLabel, initialsOf } from '@/lib/person'
import { formatDate } from '@/lib/format'

type Personne = {
  person_id: string
  person: { alias: string | null; first_name: string | null; last_name: string | null }
}

type Suivi = {
  id: string
  date_debut: Date | string
  date_sortie: Date | string | null
  types_maraude: { id: string; label: string }[]
  personnes: Personne[]
}

export function SuiviListItem({ suivi }: { suivi: Suivi }) {
  const entries = suivi.personnes.map((p) => ({ id: p.person_id, label: personLabel(p.person) }))
  const isGroupe = entries.length > 1
  const actif = !suivi.date_sortie

  return (
    <Link href={`/suivis/${suivi.id}`} className="no-underline block">
      <Card padding="md">
        <div className="flex items-start gap-3">
          <div className="flex shrink-0">
            {entries.slice(0, 3).map((e, i) => (
              <div
                key={e.id}
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-[13px] border-2 border-(--color-surface)"
                style={{
                  background: actif ? 'var(--color-primary-soft)' : 'var(--color-surface-alt)',
                  color: actif ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  marginLeft: i > 0 ? '-10px' : '0',
                  zIndex: entries.length - i,
                  position: 'relative',
                }}
              >
                {initialsOf(e.label)}
              </div>
            ))}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[15px] font-semibold text-(--color-text) truncate">
                {entries.length === 0
                  ? 'Suivi sans personne'
                  : isGroupe
                    ? entries.slice(0, 2).map((e) => e.label).join(', ') + (entries.length > 2 ? ` +${entries.length - 2}` : '')
                    : entries[0].label}
              </p>
              {isGroupe && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--color-text-muted)">
                  <Users size={11} />{entries.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[12px] text-(--color-text-muted)">Depuis le {formatDate(suivi.date_debut)}</span>
              {actif ? (
                <StatusBadge active />
              ) : (
                <span className="text-[12px] text-(--color-text-faint)">Clos le {formatDate(suivi.date_sortie!)}</span>
              )}
            </div>

            {suivi.types_maraude.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {suivi.types_maraude.map((m) => (
                  <Badge key={m.id} variant="primary">{m.label}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  )
}
