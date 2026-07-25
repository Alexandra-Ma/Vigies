'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MapPin, Pencil, FileText, Plus, UserPlus } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/Avatar'
import { InlineError } from '@/components/ui/InlineError'
import { AddPersonnesSheet } from '@/components/maraude/AddPersonnesSheet'
import { RencontreEditForm } from './RencontreEditForm'
import { addRencontrePersonnes, processRencontreSuivi, buildRencontrePersonnes } from '@/lib/api/rencontres'
import { getErrorMessage } from '@/lib/api/http'
import { personLabel } from '@/lib/person'
import type { PersonneRencontree } from '@/lib/types'
import type { RencontreDTO, SuiviRef, PrestationOption } from './types'

export function RencontreCard({ rencontre, suivi, maraudeId, maraudeDate, activeByPerson, prestations }: {
  rencontre: RencontreDTO
  suivi: SuiviRef | undefined
  maraudeId: string
  maraudeDate: string
  activeByPerson: Record<string, { suivi_id: string; maraude_id: string | null }>
  prestations: PrestationOption[]
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [addPersonOpen, setAddPersonOpen] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAddPersonnes = async (personnes: PersonneRencontree[]) => {
    await addRencontrePersonnes(rencontre.id, buildRencontrePersonnes(personnes))
    router.refresh()
  }

  const perPerson = rencontre.personnes.map((rp) => ({ rp, active: activeByPerson[rp.person_id] }))
  const withSuivi = perPerson.filter((x) => x.active)
  const withoutSuivi = perPerson.filter((x) => !x.active)
  const distinctSuiviIds = [...new Set(withSuivi.map((x) => x.active!.suivi_id))]
  const isMixed = withSuivi.length > 0 && withoutSuivi.length > 0
  const primaryLabel =
    withSuivi.length === 0 ? 'Créer un suivi' : withoutSuivi.length === 0 ? 'Ajouter au suivi en cours' : 'Ajouter au suivi & créer'

  const handleProcess = async () => {
    setProcessing(true)
    setError(null)
    try {
      const { created_suivi_id, updated_suivi_ids } = await processRencontreSuivi(rencontre.id, {
        maraude_id: maraudeId,
        date_debut: new Date(maraudeDate).toISOString(),
        observations: rencontre.observations || undefined,
        prestation_ids: rencontre.prestations.map((p) => p.id),
        personnes: rencontre.personnes.map((rp) => ({
          person_id: rp.person_id,
          ...(rp.person.sexe === 'H' || rp.person.sexe === 'F' ? { sexe: rp.person.sexe } : {}),
          ...(rp.person.tranche_age_id ? { tranche_age_id: rp.person.tranche_age_id } : {}),
          ...(rp.person.origine ? { origine: rp.person.origine } : {}),
        })),
      })
      const target = created_suivi_id ?? updated_suivi_ids[0]
      if (target) router.push(`/suivis/${target}`)
      else router.refresh()
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setProcessing(false)
    }
  }

  const names = rencontre.personnes.map((rp) => personLabel(rp.person))

  return (
    <Card padding="none">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="flex -space-x-2 shrink-0">
            {rencontre.personnes.slice(0, 3).map((rp) => <Avatar key={rp.person_id} name={personLabel(rp.person)} size="sm" />)}
            {names.length > 3 && (
              <div className="w-8 h-8 rounded-full bg-(--color-surface-alt) border-2 border-(--color-card) flex items-center justify-center text-[11px] font-bold text-(--color-text-muted)">
                +{names.length - 3}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-semibold text-(--color-text) truncate">{names.join(', ')}</p>
            {rencontre.zone && <p className="text-[12px] text-(--color-text-muted) flex items-center gap-1 mt-0.5"><MapPin size={11} />{rencontre.zone.label}</p>}
          </div>
          {suivi ? (
            <Link href={`/suivis/${suivi.id}`} className="no-underline shrink-0">
              <Badge className="bg-(--color-success-soft) text-(--color-success)">Suivi lié</Badge>
            </Link>
          ) : (
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <button onClick={handleProcess} disabled={processing} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-success) hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50">
                <Plus size={12} strokeWidth={2.5} />{processing ? 'Traitement…' : primaryLabel}
              </button>
              {distinctSuiviIds.map((id) => (
                <Link key={id} href={`/suivis/${id}`} className="flex items-center gap-1 text-[11px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity no-underline">
                  <FileText size={11} />Voir le suivi
                </Link>
              ))}
              <button onClick={() => setEditing((e) => !e)} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity cursor-pointer">
                <Pencil size={12} />{editing ? 'Fermer' : 'Modifier'}
              </button>
              <button onClick={() => setAddPersonOpen(true)} className="flex items-center gap-1 text-[12px] font-semibold text-(--color-primary) hover:opacity-80 transition-opacity cursor-pointer">
                <UserPlus size={12} />Ajouter une personne
              </button>
            </div>
          )}
        </div>
        {isMixed && (
          <p className="text-[11px] text-(--color-text-muted) mt-2 text-right">
            Ajout au suivi : {withSuivi.map((x) => personLabel(x.rp.person)).join(', ')} · Nouveau suivi : {withoutSuivi.map((x) => personLabel(x.rp.person)).join(', ')}
          </p>
        )}
        {error && <InlineError message={error} className="mt-2 px-3 py-2 text-[12px]" />}
      </CardHeader>

      {(rencontre.prestations.length > 0 || rencontre.observations) && !editing && (
        <CardContent>
          {rencontre.prestations.length > 0 && (
            <div className="flex flex-wrap gap-1.5">{rencontre.prestations.map((p) => <Badge key={p.id}>{p.label}</Badge>)}</div>
          )}
          {rencontre.observations && (
            <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">« {rencontre.observations} »</p>
          )}
        </CardContent>
      )}

      {editing && (
        <CardContent>
          <RencontreEditForm
            rencontre={rencontre}
            prestations={prestations}
            onSaved={() => { setEditing(false); router.refresh() }}
            onCancel={() => setEditing(false)}
          />
        </CardContent>
      )}

      <AddPersonnesSheet open={addPersonOpen} onOpenChange={setAddPersonOpen} onSubmit={handleAddPersonnes} />
    </Card>
  )
}
