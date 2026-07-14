import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, MapPin, Building2, FileText, UserPen } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { PersonProfile } from './PersonProfile'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'

function formatDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')
}

const FIELD_LABELS: Record<string, string> = {
  alias: 'Alias', first_name: 'Prénom', last_name: 'Nom', sexe: 'Sexe',
  tranche_age_id: "Tranche d'âge", origine: 'Origine',
  description: 'Description', phone: 'Téléphone', email: 'Email',
}
const ORIGINE_DISPLAY: Record<string, string> = {
  NATIONALITE_FRANCAISE: 'Française', UE: 'UE', HORS_UE: 'Hors UE',
  ORIGINE_DEPARTEMENT: 'Département', AUTRE_DEPARTEMENT: 'Autre dépt.',
}
const SEXE_DISPLAY: Record<string, string> = { H: 'Homme', F: 'Femme' }

function formatAuditValue(field: string, value: unknown, trancheAgeLabels: Record<string, string>): string {
  if (value === null || value === undefined || value === '') return '—'
  if (field === 'tranche_age_id') return trancheAgeLabels[value as string] ?? String(value)
  if (field === 'origine') return ORIGINE_DISPLAY[value as string] ?? String(value)
  if (field === 'sexe') return SEXE_DISPLAY[value as string] ?? String(value)
  return String(value)
}

type AuditChange = { field: string; from: unknown; to: unknown }

const AUDIT_SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at'])

const DEFAULT_UTILISATEUR = 'Marianne Doe'

export default async function PersonneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [person, centerVisits, auditEntries, trancheAges] = await Promise.all([
    prisma.person.findUnique({
      where: { id },
      include: {
        rencontres: {
          include: { rencontre: { include: { maraude: { include: { zone: true } }, zone: true, prestations: { select: { label: true } } } } },
          take: 50,
        },
        suivis_maraude: {
          select: { suivi_id: true, suivi: { select: { id: true, rencontre_id: true } } },
        },
      },
    }),
    prisma.centerVisit.findMany({
      where: { persons: { some: { person_id: id } } },
      include: { persons: { include: { person: true } }, prestations: { select: { label: true } } },
      orderBy: { visit_date: 'desc' },
      take: 50,
    }),
    prisma.auditLog.findMany({
      where: { entity_type: 'Person', entity_id: id },
      orderBy: { created_at: 'asc' },
    }),
    prisma.trancheAge.findMany(),
  ])
  const trancheAgeLabels = Object.fromEntries(trancheAges.map(t => [t.id, t.label]))

  if (!person) notFound()

  const rencontreToSuivi = new Map(
    person.suivis_maraude
      .filter(sm => sm.suivi.rencontre_id)
      .map(sm => [sm.suivi.rencontre_id!, sm.suivi.id]),
  )

  type HistoEntry = {
    key: string
    type: 'maraude' | 'centre' | 'profil'
    date: Date
    recordedAt: Date
    zone: string | null
    presta: string[]
    notes: string | null
    suivi_id: string | null
    auditChanges: AuditChange[] | null
    utilisateurNom: string
  }

  const history: HistoEntry[] = [
    ...person.rencontres.map((rp, i) => ({
      key: `r-${i}`,
      type: 'maraude' as const,
      date: rp.rencontre.maraude?.date ?? rp.rencontre.created_at,
      recordedAt: rp.rencontre.created_at,
      zone: rp.rencontre.zone?.label ?? rp.rencontre.maraude?.zone?.label ?? null,
      presta: rp.rencontre.prestations.map(p => p.label),
      notes: rp.rencontre.observations ?? null,
      suivi_id: rencontreToSuivi.get(rp.rencontre.id) ?? null,
      auditChanges: null,
      utilisateurNom: DEFAULT_UTILISATEUR,
    })),
    ...centerVisits.map((v, i) => {
      const coPersons = v.persons.filter(p => p.person_id !== id)
      const coLabel = coPersons.length > 0
        ? `avec ${coPersons.map(p => [p.person.alias, p.person.first_name, p.person.last_name].filter(Boolean)[0] ?? 'Inconnu·e').join(', ')}`
        : null
      return {
        key: `c-${i}`,
        type: 'centre' as const,
        date: v.visit_date,
        recordedAt: v.created_at,
        zone: coLabel,
        presta: v.prestations.map(p => p.label),
        notes: v.notes ?? null,
        suivi_id: null,
        auditChanges: null,
        utilisateurNom: DEFAULT_UTILISATEUR,
      }
    }),
    ...auditEntries.map((a, i) => ({
      key: `audit-${i}`,
      type: 'profil' as const,
      date: a.created_at,
      recordedAt: a.created_at,
      zone: null,
      presta: [],
      notes: a.action === 'CREATE' ? 'Fiche créée' : 'Fiche modifiée',
      suivi_id: null,
      auditChanges: a.action === 'UPDATE'
        ? ((a.changes as AuditChange[] | null) ?? []).filter(c => !AUDIT_SYSTEM_FIELDS.has(c.field))
        : null,
      utilisateurNom: a.utilisateur_nom ?? DEFAULT_UTILISATEUR,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  return (
    <>
      <Link href="/personnes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Retour aux personnes
      </Link>

      <PersonProfile person={{
        id: person.id,
        alias: person.alias,
        first_name: person.first_name,
        last_name: person.last_name,
        description: person.description,
        phone: person.phone,
        email: person.email,
        sexe: person.sexe as 'H' | 'F' | null,
        tranche_age_id: person.tranche_age_id ?? null,
        origine: person.origine ?? null,
      }} />

      {/* Historique */}
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
        Historique · {history.length} entrée{history.length !== 1 ? 's' : ''}
      </p>

      {history.length === 0 ? (
        <p className="text-sm text-(--color-text-muted) text-center py-10">Pas encore d&apos;historique.</p>
      ) : (
        <div className="space-y-3">
          {history.map(h => (
            <Card key={h.key} padding="none">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: h.type === 'maraude'
                        ? 'var(--color-primary-soft)'
                        : h.type === 'centre'
                          ? 'var(--color-success-soft)'
                          : 'var(--color-warning-soft)',
                      color: h.type === 'maraude'
                        ? 'var(--color-primary)'
                        : h.type === 'centre'
                          ? 'var(--color-success)'
                          : 'var(--color-warning)',
                    }}
                  >
                    {h.type === 'maraude' ? <MapPin size={16} /> : h.type === 'centre' ? <Building2 size={16} /> : <UserPen size={16} />}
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
                      href={`/suivis/${h.suivi_id}?person_id=${person.id}`}
                      className="flex items-center gap-1 text-[12px] font-semibold no-underline shrink-0"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      <FileText size={13} />
                      Suivi
                    </Link>
                  )}
                </div>
              </CardHeader>
              {h.type === 'profil' && h.auditChanges && h.auditChanges.length > 0 && (
                <CardContent>
                  <div className="space-y-1.5">
                    {h.auditChanges.map(c => (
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
                      {h.presta.map(p => <Badge key={p}>{p}</Badge>)}
                    </div>
                  )}
                  {h.notes && (
                    <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">
                      « {h.notes} »
                    </p>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
