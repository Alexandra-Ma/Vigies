import { prisma } from '@/lib/prisma'
import { AppError } from '@/lib/errors'
import { logAudit, diffObjects } from '@/lib/services/audit.service'
import type { CreatePersonInput, UpdatePersonInput } from '@/lib/schemas/person.schema'

export async function createPerson(data: CreatePersonInput) {
  const result = await prisma.person.create({ data })
  await logAudit('Person', result.id, 'CREATE', null)
  return result
}

export async function getPersonById(id: string) {
  const person = await prisma.person.findUnique({ where: { id } })
  if (!person) throw new AppError(404, 'Personne non trouvée')
  return person
}

export async function updatePerson(id: string, data: UpdatePersonInput) {
  const SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at'])
  const before = await getPersonById(id)
  const result = await prisma.person.update({ where: { id }, data })
  const changes = diffObjects(
    before as Record<string, unknown>,
    result as Record<string, unknown>,
  ).filter(c => !SYSTEM_FIELDS.has(c.field))
  if (changes.length > 0) await logAudit('Person', id, 'UPDATE', changes)
  return result
}

export async function deletePerson(id: string) {
  await getPersonById(id)
  await prisma.person.delete({ where: { id } })
}

export async function searchPersons(query: string) {
  const term = query.trim()
  return prisma.person.findMany({
    where: {
      OR: [
        { first_name: { contains: term, mode: 'insensitive' } },
        { last_name: { contains: term, mode: 'insensitive' } },
        { alias: { contains: term, mode: 'insensitive' } },
      ],
    },
    orderBy: { created_at: 'desc' },
    take: 50,
    include: { tranche_age: { select: { label: true } } },
  })
}

export async function listPersons() {
  return prisma.person.findMany({
    orderBy: { created_at: 'desc' },
    include: { tranche_age: { select: { label: true } } },
  })
}

export type AuditChange = { field: string; from: unknown; to: unknown }

export type PersonHistoryEntry = {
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

const AUDIT_SYSTEM_FIELDS = new Set(['id', 'created_at', 'updated_at'])
// TODO: les rencontres n'ont pas d'utilisateur enregistré en base (à ajouter au modèle).
const UTILISATEUR_TERRAIN = 'Équipe maraude'

/** Personne + historique consolidé (rencontres, venues centre, audit) trié par date desc. */
export async function getPersonWithHistory(id: string) {
  const [person, centerVisits, auditEntries, trancheAges] = await Promise.all([
    prisma.person.findUnique({
      where: { id },
      include: {
        rencontres: {
          include: { rencontre: { include: { maraude: { include: { zone: true } }, zone: true, prestations: { select: { label: true } } } } },
          take: 50,
        },
        suivis_maraude: { select: { suivi_id: true, suivi: { select: { id: true, rencontre_id: true } } } },
      },
    }),
    prisma.centerVisit.findMany({
      where: { persons: { some: { person_id: id } } },
      include: {
        persons: { include: { person: true } },
        prestations: { select: { label: true } },
        utilisateur: { select: { prenom: true, nom: true } },
      },
      orderBy: { visit_date: 'desc' },
      take: 50,
    }),
    prisma.auditLog.findMany({ where: { entity_type: 'Person', entity_id: id }, orderBy: { created_at: 'asc' } }),
    prisma.trancheAge.findMany({ select: { id: true, label: true } }),
  ])

  if (!person) return null

  const trancheAgeLabels = Object.fromEntries(trancheAges.map((t) => [t.id, t.label]))

  const rencontreToSuivi = new Map(
    person.suivis_maraude
      .filter((sm) => sm.suivi.rencontre_id)
      .map((sm) => [sm.suivi.rencontre_id!, sm.suivi.id]),
  )

  const history: PersonHistoryEntry[] = [
    ...person.rencontres.map((rp, i) => ({
      key: `r-${i}`,
      type: 'maraude' as const,
      date: rp.rencontre.maraude?.date ?? rp.rencontre.created_at,
      recordedAt: rp.rencontre.created_at,
      zone: rp.rencontre.zone?.label ?? rp.rencontre.maraude?.zone?.label ?? null,
      presta: rp.rencontre.prestations.map((p) => p.label),
      notes: rp.rencontre.observations ?? null,
      suivi_id: rencontreToSuivi.get(rp.rencontre.id) ?? null,
      auditChanges: null,
      utilisateurNom: UTILISATEUR_TERRAIN,
    })),
    ...centerVisits.map((v, i) => {
      const coPersons = v.persons.filter((p) => p.person_id !== id)
      const coLabel = coPersons.length > 0
        ? `avec ${coPersons.map((p) => [p.person.alias, p.person.first_name, p.person.last_name].filter(Boolean)[0] ?? 'Inconnu·e').join(', ')}`
        : null
      return {
        key: `c-${i}`,
        type: 'centre' as const,
        date: v.visit_date,
        recordedAt: v.created_at,
        zone: coLabel,
        presta: v.prestations.map((p) => p.label),
        notes: v.notes ?? null,
        suivi_id: null,
        auditChanges: null,
        utilisateurNom: v.utilisateur ? `${v.utilisateur.prenom} ${v.utilisateur.nom}` : UTILISATEUR_TERRAIN,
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
        ? ((a.changes as AuditChange[] | null) ?? []).filter((c) => !AUDIT_SYSTEM_FIELDS.has(c.field))
        : null,
      utilisateurNom: a.utilisateur_nom ?? UTILISATEUR_TERRAIN,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  return { person, history, trancheAgeLabels }
}
