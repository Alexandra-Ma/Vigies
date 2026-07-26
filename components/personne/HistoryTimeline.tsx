import Link from 'next/link'
import { MapPin, Building2, UserPen, FileText } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, formatTime } from '@/lib/format'
import { SEXE_LABELS, ORIGINE_LABELS } from '@/lib/labels'
import type { Sexe, Origine } from '@prisma/client'
import type { PersonHistoryEntry } from '@/lib/services/person.service'

const FIELD_LABELS: Record<string, string> = {
  alias: 'Alias', first_name: 'Prénom', last_name: 'Nom', sexe: 'Sexe',
  tranche_age_id: "Tranche d'âge", origine: 'Origine',
  description: 'Description', phone: 'Téléphone', email: 'Email',
}

function formatAuditValue(field: string, value: unknown, trancheAgeLabels: Record<string, string>): string {
  if (value === null || value === undefined || value === '') return '—'
  if (field === 'tranche_age_id') return trancheAgeLabels[value as string] ?? String(value)
  if (field === 'origine') return ORIGINE_LABELS[value as Origine] ?? String(value)
  if (field === 'sexe') return SEXE_LABELS[value as Sexe] ?? String(value)
  return String(value)
}

const TONE = {
  maraude: { bg: 'var(--color-primary-soft)', fg: 'var(--color-primary)', icon: MapPin },
  centre: { bg: 'var(--color-success-soft)', fg: 'var(--color-success)', icon: Building2 },
  profil: { bg: 'var(--color-warning-soft)', fg: 'var(--color-warning)', icon: UserPen },
} as const

export function HistoryTimeline({ history, personId, trancheAgeLabels }: {
  history: PersonHistoryEntry[]
  personId: string
  trancheAgeLabels: Record<string, string>
}) {
  return (
    <>
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
        Historique · {history.length} entrée{history.length !== 1 ? 's' : ''}
      </p>

      {history.length === 0 ? (
        <EmptyState title="Pas encore d'historique." />
      ) : (
        <div className="space-y-3">
          {history.map((h) => {
            const tone = TONE[h.type]
            const Icon = tone.icon
            return (
              <Card key={h.key} padding="none">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: tone.bg, color: tone.fg }}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-(--color-text)">
                        {h.type === 'maraude'
                          ? h.zone ? `Maraude · ${h.zone}` : 'Maraude'
                          : h.type === 'centre'
                            ? h.zone ? `Venue au centre · ${h.zone}` : 'Venue au centre'
                            : h.notes ?? 'Fiche modifiée'}
                      </p>
                      <p className="text-[12px] text-(--color-text-muted) mt-0.5">
                        {formatDate(h.date)} · {formatTime(h.recordedAt)} · <span className="font-medium">{h.utilisateurNom}</span>
                      </p>
                    </div>
                    {h.suivi_id && (
                      <Link
                        href={`/suivis/${h.suivi_id}?person_id=${personId}`}
                        className="flex items-center gap-1 text-[12px] font-semibold no-underline shrink-0 text-(--color-primary)"
                      >
                        <FileText size={13} />Suivi
                      </Link>
                    )}
                  </div>
                </CardHeader>
                {h.type === 'profil' && h.auditChanges && h.auditChanges.length > 0 && (
                  <CardContent>
                    <div className="space-y-1.5">
                      {h.auditChanges.map((c) => (
                        <div key={c.field} className="flex items-center gap-2 text-[12px] flex-wrap">
                          <span className="w-24 shrink-0 text-(--color-text-muted) font-medium">{FIELD_LABELS[c.field] ?? c.field}</span>
                          <span className="text-(--color-text-faint) line-through">{formatAuditValue(c.field, c.from, trancheAgeLabels)}</span>
                          <span className="text-(--color-text-faint)">→</span>
                          <span className="text-(--color-text) font-semibold">{formatAuditValue(c.field, c.to, trancheAgeLabels)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
                {h.type !== 'profil' && (h.presta.length > 0 || h.notes) && (
                  <CardContent>
                    {h.presta.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {h.presta.map((p) => <Badge key={p}>{p}</Badge>)}
                      </div>
                    )}
                    {h.notes && (
                      <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">« {h.notes} »</p>
                    )}
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
