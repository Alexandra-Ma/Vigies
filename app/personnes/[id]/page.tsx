import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, MapPin, Building2, Phone } from 'lucide-react'
import { PERSONNES, HISTORIQUE } from '@/lib/data'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar } from '@/components/ui/Avatar'

export default async function PersonneDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const person = PERSONNES.find(p => p.id === id)
  if (!person) notFound()

  const history = HISTORIQUE[id] || []

  const profileRows = [
    { label: 'Logement', value: person.logement },
    { label: 'Situation familiale', value: person.situation },
    { label: 'Ressources', value: person.ressources },
    { label: 'Langue', value: person.langue },
  ]

  return (
    <>
      <Link href="/personnes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--color-text-muted) hover:text-(--color-text) no-underline mb-6 transition-colors">
        <ChevronLeft size={16} />
        Retour aux personnes
      </Link>

      {/* Header card */}
      <Card padding="none" className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-3 sm:gap-4">
            <Avatar name={person.alias} size="lg" />
            <div className="flex-1 min-w-0">
              <h1 className="text-[18px] sm:text-[22px] font-bold text-(--color-text) tracking-tight">{person.alias}</h1>
              <p className="text-[13px] text-(--color-text-muted) mt-0.5">
                {person.sexe} · {person.age} · {person.langue} · vu·e {person.lastSeen}
              </p>
              <p className="text-[13px] text-(--color-text-muted) mt-1.5 leading-relaxed">{person.desc}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {person.tags.map(tag => <Badge key={tag} variant="primary">{tag}</Badge>)}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Profil social */}
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">Profil social</p>
      <Card padding="none" className="mb-6">
        {profileRows.map(({ label, value }, i) => (
          <div key={label}>
            <div className="flex items-start gap-4 px-4 py-3.5">
              <div className="flex-1">
                <p className="text-[12px] text-(--color-text-muted) font-medium">{label}</p>
                <p className="text-[14px] text-(--color-text) font-semibold mt-0.5">{value}</p>
              </div>
            </div>
            {i < profileRows.length - 1 && <Separator />}
          </div>
        ))}
        <Separator />
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Phone size={16} className="text-(--color-primary) shrink-0" />
          <p className="flex-1 text-[14px] text-(--color-text) font-semibold">Référent·e suivi</p>
          <p className="text-[13px] text-(--color-text-muted)">Léna M.</p>
        </div>
      </Card>

      {/* Historique */}
      <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide mb-3">
        Historique · {history.length} entrée{history.length !== 1 ? 's' : ''}
      </p>

      {history.length === 0 ? (
        <p className="text-sm text-(--color-text-muted) text-center py-10">Pas encore d&apos;historique.</p>
      ) : (
        <div className="space-y-3">
          {history.map((h, i) => (
            <Card key={i} padding="none">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: h.type === 'maraude' ? 'var(--color-primary-soft)' : 'var(--color-success-soft)',
                      color: h.type === 'maraude' ? 'var(--color-primary)' : 'var(--color-success)',
                    }}
                  >
                    {h.type === 'maraude' ? <MapPin size={16} /> : <Building2 size={16} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-(--color-text)">
                      {h.type === 'maraude' ? `Maraude · ${h.zone}` : 'Venue au centre'}
                    </p>
                    <p className="text-[12px] text-(--color-text-muted) mt-0.5">{h.date}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {h.presta.map(p => <Badge key={p}>{p}</Badge>)}
                </div>
                {h.notes && (
                  <p className="mt-2.5 text-[13px] text-(--color-text-muted) italic pl-2.5 border-l-2 border-(--color-border)">
                    « {h.notes} »
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
