'use client'
import { useEffect, useCallback, useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ChevronLeft, ChevronDown, Save, X, Calendar, Plus, Check,
  FileText, BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type {
  AccompagnementTheme,
  AccompagnementStatut,
  JournalKind,
} from '@prisma/client'

// ── Libellés FR ──────────────────────────────────────────────

const MESURE_LABELS: Record<string, string> = {
  JEUNES_MARAUDE_MIXTE: 'Jeunes maraude mixte',
  FAMILLE_MARAUDE_MIXTE: 'Famille maraude mixte',
  EMR: 'EMR',
}
const SITUATION_FAMILIALE_LABELS: Record<string, string> = {
  PERSONNE_SEULE: 'Seul·e',
  FAMILLE_MONOPARENTALE: 'Monoparentale',
  COUPLE_SANS_ENFANT: 'Couple sans enfant',
  COUPLE_AVEC_ENFANT: 'Couple avec enfant(s)',
}
const HABITAT_LABELS: Record<string, string> = {
  LOGEMENT_PUBLIC: 'Logement public', LOGEMENT_ADOMA: 'ADOMA',
  LOGEMENT_PRIVE: 'Logement privé', HEBERGEMENT_TIERS: 'Hébergement tiers',
  URGENCE: 'Urgence', CHRS: 'CHRS', CARAVANE: 'Caravane',
  SQUAT: 'Squat', TENTE: 'Tente', BIDONVILLE: 'Bidonville', RUE: 'Rue',
}
const ZONE_LABELS: Record<string, string> = {
  PERPIGNAN: 'Perpignan', PIA: 'Pia', RIVESALTES: 'Rivesaltes',
  BOMPAS: 'Bompas', CABESTANY: 'Cabestany', ARGELES_SUR_MER: 'Argelès-sur-Mer',
  CANET: 'Canet', SAINTE_MARIE: 'Sainte-Marie', CORNEILLA_DEL_VERCOL: 'Corneilla-del-Vercol',
  ELNE: 'Elne', ILLE_SUR_TET: 'Ille-sur-Têt', LE_SOLER: 'Le Soler',
  SALSES_LE_CHATEAU: 'Salses-le-Château', SAINT_LAURENT_SALANQUE: 'Saint-Laurent-de-la-Salanque',
  HORS_DEPARTEMENT: 'Hors département',
}
const RESSOURCE_LABELS: Record<string, string> = {
  SANS_RESSOURCES: 'Sans ressources', RSA_SOCLE: 'RSA socle',
  RSA_ACTIVITE: 'RSA activité', RSA_MAJORE: 'RSA majoré',
  AAH: 'AAH', POLE_EMPLOI: 'Pôle Emploi', GARANTIE_JEUNE: 'Garantie jeune',
  FORMATION_TRAVAIL: 'Formation / Travail', RETRAITE: 'Retraite',
}
const TRANCHE_AGE_LABELS: Record<string, string> = {
  AGE_0_6: '0–6 ans', AGE_7_15: '7–15 ans', AGE_16_24: '16–24 ans',
  AGE_25_36: '25–36 ans', AGE_37_45: '37–45 ans', AGE_46_59: '46–59 ans', AGE_60_PLUS: '60 ans +',
}
const ORIGINE_LABELS: Record<string, string> = {
  NATIONALITE_FRANCAISE: 'Française', UE: 'UE', HORS_UE: 'Hors UE',
  ORIGINE_DEPARTEMENT: 'Dept. 66', AUTRE_DEPARTEMENT: 'Autre département',
}
const LOGEMENT_FINAL_LABELS: Record<string, string> = {
  LOGEMENT_PRIVE: 'Logement privé', LOGEMENT_PUBLIC: 'Logement public',
  IML: 'IML', MAISON_RETRAITE: 'Maison retraite', ACT: 'ACT',
  HEBERGEMENT_TIERS: 'Hébergement tiers', MAISON_RELAIS: 'Maison relais',
  LHSS: 'LHSS', RUE: 'Rue', CHRS: 'CHRS', CARAVANE: 'Caravane',
  SQUAT: 'Squat', BIDONVILLE: 'Bidonville',
}

// ── Référentiel mesures d'accompagnement ─────────────────────

type ThemeDef = {
  id: AccompagnementTheme
  label: string
  color: string
  groups: { id: string; label: string; items: string[] }[]
}

const THEMES: ThemeDef[] = [
  {
    id: 'SANTE', label: 'Santé', color: '#DC2626',
    groups: [
      { id: 'acces-droits', label: 'Accès aux droits', items: ['CPAM', 'RSI', 'MSA', 'CMUB', 'ACS', 'AME'] },
      { id: 'acces-soins', label: 'Accès aux soins', items: ['Vaccination', 'Addiction', 'Secours exceptionnels', 'Bien-être'] },
      { id: 'prevention', label: 'Prévention santé', items: ['CLAT', 'MDPH', 'SESSAD', 'PA/PH', 'PMI', 'Hygiène / salubrité / sécurité', 'ARS', 'Gestion pharmacie'] },
    ],
  },
  {
    id: 'ENFANCE', label: 'Mesure enfance', color: '#0891B2',
    groups: [
      { id: 'mesure', label: 'Type de mesure', items: ['Placement', 'Éducative'] },
    ],
  },
  {
    id: 'LOGEMENT', label: 'Logement · ASLL', color: '#7C3AED',
    groups: [
      { id: 'asll-projet', label: 'ASLL — Projet', items: ['Médiation', 'Habitat adapté PDALPD', 'Bailleurs publics', 'Bailleurs privés', 'Résidence préfectorale', 'DALO', 'DAHO', 'SIAO', 'PSA'] },
      { id: 'asll-acces', label: 'ASLL — Accès', items: ['Médiation', 'CLAFI', 'Chantier école', 'Aide sociale', 'PIE', 'Assurance', 'ADL bail', 'ERDF/Eau'] },
      { id: 'asll-maintien', label: 'ASLL — Maintien', items: ['Médiation', 'Apurement loyer', 'Apurement énergies', 'Appropriation logement', 'Appropriation quartier'] },
    ],
  },
  {
    id: 'MEDIATION', label: 'Médiation', color: '#D97706',
    groups: [
      { id: 'tiers', label: 'Tiers concerné', items: ['CA', 'CG', 'CPAM/RSI/RSA', 'MDPH', 'Caisse retraite', 'Pôle Emploi', 'Banque', 'Assurance', 'Centre des impôts', 'Aide juridictionnelle', 'Naturalisation', 'Préfecture', 'Autorités gestionnaires', 'Commune'] },
      { id: 'finalite', label: 'Finalité', items: ['Régularisation de droits', 'Accès aux droits', 'Rappels de devoirs'] },
    ],
  },
  {
    id: 'BUDGET', label: 'Budget', color: '#059669',
    groups: [
      { id: 'actions', label: 'Actions', items: ['Normalisation bancaire', 'Épargne', 'Succession', 'Appropriation docs admin.', 'Aide au crédit', 'Recours OMP/PV', 'Résorption de dettes', 'Aides financières'] },
    ],
  },
  {
    id: 'INSERTION', label: 'Insertion', color: '#4F46E5',
    groups: [
      { id: 'orientation', label: 'Orientation', items: ['CG/CER', 'MLJ', 'Pôle Emploi', 'Chambre de commerce/AGRI', 'MDE'] },
      { id: 'aides', label: 'Aides', items: ['CV & lettre de motivation', 'Aides aux déclarations'] },
    ],
  },
]

const STATUTS: { id: AccompagnementStatut; label: string; color: string }[] = [
  { id: 'ENGAGEE',   label: 'Engagée',   color: 'var(--color-primary)' },
  { id: 'EN_COURS',  label: 'En cours',  color: 'var(--color-warning)' },
  { id: 'TERMINEE',  label: 'Terminée',  color: 'var(--color-success)' },
  { id: 'ECHEC',     label: 'Échec',     color: 'var(--color-danger)' },
  { id: 'SUSPENDUE', label: 'Suspendue', color: 'var(--color-text-muted)' },
]

const JOURNAL_KIND_FILTERS = [
  { id: 'all' as const,    label: 'Tout' },
  { id: 'MESURE' as const, label: 'Mesures' },
  { id: 'STATUS' as const, label: 'Statuts' },
  { id: 'NOTE' as const,   label: 'Notes' },
]

// ── Types ─────────────────────────────────────────────────────

type SuiviComplet = {
  id: string
  date_debut: string
  date_sortie: string | null
  notes: string | null
  personnes: Array<{
    person_id: string
    sexe: string | null
    tranche_age: string | null
    origine: string | null
    ressources: string[]
    notes_accompagnement: string | null
    person: { id: string; alias: string | null; first_name: string | null; last_name: string | null }
  }>
  situation_initiale: {
    mesures: string[]
    situation_familiale: string | null
    types_habitat: string[]
    zones_stationnement: string[]
    notes: string | null
  } | null
  situation_finale: {
    ressources: string[]
    situation_finale_logement: string | null
    notes: string | null
  } | null
}

type AccompagnementItem = {
  id: string
  suivi_id: string
  person_id: string
  theme: AccompagnementTheme
  groupe: string
  mesure: string
  statut: AccompagnementStatut
  note: string | null
  created_at: string
  updated_at: string
}

type JournalEntry = {
  id: string
  suivi_id: string
  kind: JournalKind
  text: string
  icon: string | null
  theme_color: string | null
  theme: AccompagnementTheme | null
  person_label: string | null
  agent: string
  created_at: string
}

// ── Utilitaires ───────────────────────────────────────────────

function personLabel(p: SuiviComplet['personnes'][0]['person']): string {
  if (p.alias) return p.alias
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Inconnu·e'
}

function initials(label: string): string {
  return label.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function daysBetween(from: string, to?: string | null): number {
  const a = new Date(from)
  const b = to ? new Date(to) : new Date()
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}

function groupByDate(entries: JournalEntry[]): { date: string; items: JournalEntry[] }[] {
  const groups: { date: string; items: JournalEntry[] }[] = []
  let cur: { date: string; items: JournalEntry[] } | null = null
  for (const e of entries) {
    const date = formatDate(e.created_at)
    if (!cur || cur.date !== date) {
      cur = { date, items: [] }
      groups.push(cur)
    }
    cur.items.push(e)
  }
  return groups
}

// ── Composants de base ────────────────────────────────────────

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-2 rounded-xl border text-[12px] font-semibold transition-colors cursor-pointer text-left"
      style={{
        borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
        background: active ? 'var(--color-primary-soft)' : 'var(--color-surface)',
        color: active ? 'var(--color-primary)' : 'var(--color-text)',
      }}
    >
      {label}
    </button>
  )
}

function MultiGrid({ options, value, onChange, cols = 2 }: {
  options: Record<string, string>; value: string[]; onChange: (v: string[]) => void; cols?: number
}) {
  const colClass = { 2: 'grid-cols-2', 3: 'grid-cols-3' }[cols] ?? 'grid-cols-2'
  return (
    <div className={`grid ${colClass} gap-2`}>
      {Object.entries(options).map(([key, lbl]) => (
        <Chip key={key} label={lbl} active={value.includes(key)}
          onClick={() => onChange(value.includes(key) ? value.filter(v => v !== key) : [...value, key])} />
      ))}
    </div>
  )
}

function RadioGrid({ options, value, onChange, cols = 2 }: {
  options: Record<string, string>; value: string | null; onChange: (v: string | null) => void; cols?: number
}) {
  const colClass = { 2: 'grid-cols-2', 3: 'grid-cols-3' }[cols] ?? 'grid-cols-2'
  return (
    <div className={`grid ${colClass} gap-2`}>
      {Object.entries(options).map(([key, lbl]) => (
        <Chip key={key} label={lbl} active={value === key}
          onClick={() => onChange(value === key ? null : key)} />
      ))}
    </div>
  )
}

function Volet({ title, count, defaultOpen = false, children }: {
  title: string; count: number; defaultOpen?: boolean; children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-(--color-border) rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 cursor-pointer transition-colors hover:bg-(--color-surface-alt)"
        style={{ background: open ? 'var(--color-surface-alt)' : 'var(--color-surface)' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[14px] font-bold text-(--color-text)">{title}</span>
          {count > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold"
              style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}>
              {count}
            </span>
          )}
        </div>
        <ChevronDown size={16} className="text-(--color-text-muted) transition-transform shrink-0"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-3 border-t border-(--color-border) space-y-3">
          {children}
        </div>
      )}
    </div>
  )
}


function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-widest px-1 mb-2">
      {children}
    </p>
  )
}

function SectionCollapsible({ title, summary, defaultOpen = true, children }: {
  title: string
  summary: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-(--color-border) rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-start gap-3 px-4 py-3.5 cursor-pointer text-left transition-colors hover:bg-(--color-surface-alt)"
        style={{ background: open ? 'var(--color-surface-alt)' : 'var(--color-surface)' }}
      >
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-widest mb-0.5">{title}</p>
          {!open && (
            <p className="text-[13px] text-(--color-text) leading-snug mt-0.5">{summary}</p>
          )}
        </div>
        <ChevronDown size={16} className="text-(--color-text-muted) transition-transform shrink-0 mt-1"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-3 border-t border-(--color-border) space-y-4">
          {children}
        </div>
      )}
    </div>
  )
}

// ── Collapsible sub-section (Identité / Accompagnement) ───────

function CollapsibleBlock({ title, summary, badge, defaultOpen = false, children }: {
  title: string
  summary?: string
  badge?: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-(--color-border) rounded-xl overflow-hidden mt-2">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-2.5 cursor-pointer text-left hover:bg-(--color-surface-alt) transition-colors"
        style={{ borderBottom: open ? '1px solid var(--color-border)' : 'none' }}
      >
        <span className="text-[11px] font-bold text-(--color-text-muted) uppercase tracking-wider shrink-0">{title}</span>
        {summary && (
          <span className="flex-1 min-w-0 text-[12px] text-(--color-text) truncate">{summary}</span>
        )}
        {badge != null && badge > 0 && (
          <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-bold"
            style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
            {badge}
          </span>
        )}
        <ChevronDown size={14} className="text-(--color-text-muted) transition-transform shrink-0"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
      {open && <div className="p-3">{children}</div>}
    </div>
  )
}

// ── Pill mesure avec statut ────────────────────────────────────

function MesurePill({ label, state, onEngage, onClickActive }: {
  label: string
  state: AccompagnementItem | undefined
  onEngage: () => void
  onClickActive: () => void
}) {
  const statut = state ? STATUTS.find(s => s.id === state.statut) : null
  const isOn = !!state
  return (
    <button
      type="button"
      onClick={isOn ? onClickActive : onEngage}
      title={isOn ? `${statut?.label} — clic pour mettre à jour` : 'Engager cette mesure'}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors border"
      style={isOn ? {
        background: statut?.color + '15',
        borderColor: statut?.color,
        color: statut?.color,
      } : {
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        color: 'var(--color-text)',
      }}
    >
      {isOn ? (
        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: statut?.color }} />
      ) : (
        <Plus size={11} className="opacity-50 shrink-0" />
      )}
      {label}
      {isOn && state?.statut === 'TERMINEE' && <Check size={11} className="shrink-0" />}
    </button>
  )
}

// ── Matrice accompagnement (par personne) ─────────────────────

function AccompagnementMatrix({ personId, accompagnements, onEngage, onClickActive }: {
  personId: string
  accompagnements: AccompagnementItem[]
  onEngage: (theme: AccompagnementTheme, groupe: string, mesure: string) => void
  onClickActive: (item: AccompagnementItem) => void
}) {
  const [activeTheme, setActiveTheme] = useState<AccompagnementTheme>('SANTE')
  const theme = THEMES.find(t => t.id === activeTheme)!

  const countByTheme = useMemo(() => {
    const c: Record<string, number> = {}
    THEMES.forEach(t => {
      c[t.id] = accompagnements.filter(a => a.person_id === personId && a.theme === t.id).length
    })
    return c
  }, [accompagnements, personId])

  const findItem = (groupe: string, mesure: string) =>
    accompagnements.find(a => a.person_id === personId && a.theme === activeTheme && a.groupe === groupe && a.mesure === mesure)

  return (
    <div>
      {/* Tabs thèmes */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {THEMES.map(t => {
          const on = activeTheme === t.id
          const n = countByTheme[t.id] ?? 0
          return (
            <button key={t.id} type="button" onClick={() => setActiveTheme(t.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer border transition-colors"
              style={on ? {
                background: t.color + '15',
                borderColor: t.color,
                color: t.color,
              } : {
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              {t.label}
              {n > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                  style={{ background: on ? t.color : 'var(--color-surface-alt)', color: on ? '#fff' : 'var(--color-text-muted)' }}>
                  {n}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Groupes du thème actif */}
      <div className="space-y-3">
        {theme.groups.map((g, gi) => (
          <div key={g.id}>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: theme.color }} />
              <span className="text-[11px] font-bold text-(--color-text) uppercase tracking-wide">{g.label}</span>
              <div className="flex-1 h-px bg-(--color-border)" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map(item => (
                <MesurePill key={`${g.id}-${item}`}
                  label={item}
                  state={findItem(g.id, item)}
                  onEngage={() => onEngage(theme.id, g.id, item)}
                  onClickActive={() => {
                    const found = findItem(g.id, item)
                    if (found) onClickActive(found)
                  }}
                />
              ))}
            </div>
            {gi < theme.groups.length - 1 && <div className="mt-3" />}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Popover mise à jour mesure ────────────────────────────────

function MesurePopover({ item, personLabel: personLabelProp, onClose, onUpdate, onRemove }: {
  item: AccompagnementItem
  personLabel: string
  onClose: () => void
  onUpdate: (statut: AccompagnementStatut, note: string) => void
  onRemove: () => void
}) {
  const [statut, setStatut] = useState<AccompagnementStatut>(item.statut)
  const [note, setNote] = useState(item.note ?? '')
  const theme = THEMES.find(t => t.id === item.theme)!

  return createPortal(
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-sm sm:max-w-md h-full bg-(--color-surface) flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-(--color-border)">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: theme.color + '22', color: theme.color }}>
            <FileText size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider">
              {personLabelProp ? `${personLabelProp} · ` : ''}{theme.label} › {item.groupe}
            </p>
            <p className="text-[16px] font-bold text-(--color-text) leading-tight">{item.mesure}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-2">Statut</p>
            <div className="flex flex-wrap gap-2">
              {STATUTS.map(s => {
                const on = statut === s.id
                return (
                  <button key={s.id} type="button" onClick={() => setStatut(s.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer border transition-colors"
                    style={on ? {
                      background: s.color + '15', borderColor: s.color, color: s.color,
                    } : {
                      background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)',
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.color }} />
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block">Note d'accompagnement</Label>
            <Textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="Précisions, démarches en cours, prochaine étape…" rows={4} />
          </div>
          <div className="p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-[12px]">
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-1.5">Métadonnées</p>
            <p className="text-(--color-text-muted)">Engagée le <span className="font-semibold text-(--color-text)">{formatDate(item.created_at)}</span></p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 py-4 border-t border-(--color-border) bg-(--color-surface)">
          <Button variant="danger" size="sm" icon={<X size={14} />} onClick={onRemove}>Retirer</Button>
          <div className="flex-1" />
          <Button variant="secondary" size="sm" onClick={onClose}>Annuler</Button>
          <Button size="sm" icon={<Check size={14} />} onClick={() => onUpdate(statut, note)}>Enregistrer</Button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── PersonneOnglet ─────────────────────────────────────────────

function PersonneOnglet({ p, suiviId, accompagnements, onAccompagnementAdd, onAccompagnementUpdate, onAccompagnementRemove, onJournalAdd }: {
  p: SuiviComplet['personnes'][0]
  suiviId: string
  accompagnements: AccompagnementItem[]
  onAccompagnementAdd: (item: AccompagnementItem) => void
  onAccompagnementUpdate: (id: string, data: Partial<AccompagnementItem>) => void
  onAccompagnementRemove: (id: string) => void
  onJournalAdd: (entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'agent'>) => void
}) {
  const [sexe, setSexe] = useState<string | null>(p.sexe)
  const [tranche, setTranche] = useState<string | null>(p.tranche_age)
  const [origine, setOrigine] = useState<string | null>(p.origine)
  const [ressources, setRessources] = useState<string[]>(p.ressources)
  const [saving, setSaving] = useState(false)
  const [popoverItem, setPopoverItem] = useState<AccompagnementItem | null>(null)
  const [notesAccomp, setNotesAccomp] = useState(p.notes_accompagnement ?? '')

  const label = personLabel(p.person)
  const metaSummary = [
    sexe ? (sexe === 'H' ? 'H' : sexe === 'F' ? 'F' : 'Autre') : null,
    tranche ? TRANCHE_AGE_LABELS[tranche] : null,
    origine ? ORIGINE_LABELS[origine] : null,
  ].filter(Boolean).join(' · ')

  const personAccompagnements = accompagnements.filter(a => a.person_id === p.person_id)
  const countAccompagnements = personAccompagnements.length

  const handleSaveIdentite = async () => {
    setSaving(true)
    try {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sexe, tranche_age: tranche, origine, ressources }),
      })
    } finally { setSaving(false) }
  }

  const isMock = suiviId.startsWith('mock-')

  const handleSaveNotes = async () => {
    if (!isMock) {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes_accompagnement: notesAccomp || null }),
      })
    }
  }

  const handleEngage = async (theme: AccompagnementTheme, groupe: string, mesure: string) => {
    const now = new Date().toISOString()
    const localItem: AccompagnementItem = {
      id: crypto.randomUUID(), suivi_id: suiviId, person_id: p.person_id,
      theme, groupe, mesure, statut: 'ENGAGEE', note: null,
      created_at: now, updated_at: now,
    }
    const themeDef = THEMES.find(t => t.id === theme)
    const journalPayload = {
      kind: 'MESURE' as const,
      text: `${label} · Mesure engagée · ${themeDef?.label} › ${groupe} · ${mesure}`,
      icon: 'FileText',
      theme_color: themeDef?.color ?? null,
      theme: theme as AccompagnementTheme,
      person_label: label,
    }
    if (isMock) {
      onAccompagnementAdd(localItem)
      onJournalAdd(journalPayload)
      return
    }
    const res = await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme, groupe, mesure }),
    })
    const item: AccompagnementItem = res.ok ? await res.json() : localItem
    onAccompagnementAdd(item)
    if (res.ok) await addJournalEntryApi(suiviId, journalPayload)
    onJournalAdd(journalPayload)
  }

  const handleUpdate = async (statut: AccompagnementStatut, note: string) => {
    if (!popoverItem) return
    onAccompagnementUpdate(popoverItem.id, { statut, note: note || null })
    if (statut !== popoverItem.statut) {
      const statutLabel = STATUTS.find(s => s.id === statut)?.label
      const themeDef = THEMES.find(t => t.id === popoverItem.theme)
      const journalPayload = {
        kind: 'STATUS' as const,
        text: `${label} · Statut → ${statutLabel} · ${themeDef?.label} › ${popoverItem.mesure}${note.trim() ? `\n${note.trim()}` : ''}`,
        icon: 'Check',
        theme_color: themeDef?.color ?? null,
        theme: (popoverItem.theme ?? null) as AccompagnementTheme | null,
        person_label: label,
      }
      onJournalAdd(journalPayload)
      if (!isMock) {
        const res = await fetch(
          `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${popoverItem.id}`,
          { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut, note: note || null }) }
        )
        if (res.ok) await addJournalEntryApi(suiviId, journalPayload)
      }
    } else if (!isMock) {
      await fetch(
        `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${popoverItem.id}`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut, note: note || null }) }
      )
    }
    setPopoverItem(null)
  }

  const handleRemove = async () => {
    if (!popoverItem) return
    onAccompagnementRemove(popoverItem.id)
    const themeDef = THEMES.find(t => t.id === popoverItem.theme)
    const journalPayload = {
      kind: 'STATUS' as const,
      text: `${label} · Mesure retirée · ${themeDef?.label} › ${popoverItem.mesure}`,
      icon: 'X',
      theme_color: themeDef?.color ?? null,
      theme: (popoverItem.theme ?? null) as AccompagnementTheme | null,
      person_label: label,
    }
    onJournalAdd(journalPayload)
    if (!isMock) {
      const res = await fetch(
        `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${popoverItem.id}`,
        { method: 'DELETE' }
      )
      if (res.ok) await addJournalEntryApi(suiviId, journalPayload)
    }
    setPopoverItem(null)
  }

  return (
    <>
      <CollapsibleBlock
        title="Identité"
        summary={metaSummary || 'Non renseignée'}
        defaultOpen={!p.sexe && !p.tranche_age}
      >
        <div className="space-y-3">
          <div>
            <Label className="mb-1.5 block">Sexe</Label>
            <RadioGrid options={{ H: 'Homme', F: 'Femme' }} value={sexe} onChange={setSexe} cols={2} />
          </div>
          <div>
            <Label className="mb-1.5 block">Tranche d&apos;âge</Label>
            <RadioGrid options={TRANCHE_AGE_LABELS} value={tranche} onChange={setTranche} cols={3} />
          </div>
          <div>
            <Label className="mb-1.5 block">Origine</Label>
            <RadioGrid options={ORIGINE_LABELS} value={origine} onChange={setOrigine} cols={2} />
          </div>
          <div>
            <Label className="mb-1.5 block">Ressources</Label>
            <MultiGrid options={RESSOURCE_LABELS} value={ressources} onChange={setRessources} cols={2} />
          </div>
          <Button size="sm" icon={<Save size={14} />} onClick={handleSaveIdentite} disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </div>
      </CollapsibleBlock>

      <CollapsibleBlock
        title="Accompagnement social"
        summary={countAccompagnements > 0
          ? `${countAccompagnements} mesure${countAccompagnements > 1 ? 's' : ''} active${countAccompagnements > 1 ? 's' : ''}`
          : 'Aucune mesure engagée'}
        badge={countAccompagnements}
        defaultOpen={false}
      >
        <AccompagnementMatrix
          personId={p.person_id}
          accompagnements={accompagnements}
          onEngage={handleEngage}
          onClickActive={setPopoverItem}
        />
      </CollapsibleBlock>

      <div className="border border-(--color-border) rounded-xl mt-2 p-3 space-y-2">
        <Label className="text-[11px] font-bold text-(--color-text-muted) uppercase tracking-wider block">Notes suivi</Label>
        <Textarea
          value={notesAccomp}
          onChange={e => setNotesAccomp(e.target.value)}
          onBlur={handleSaveNotes}
          placeholder="Observations, points d'attention, démarches en cours…"
          rows={3}
        />
      </div>

      {popoverItem && (
        <MesurePopover
          item={popoverItem}
          personLabel={label}
          onClose={() => setPopoverItem(null)}
          onUpdate={handleUpdate}
          onRemove={handleRemove}
        />
      )}
    </>
  )
}

// ── Journal de bord ───────────────────────────────────────────

function JournalBord({ entries, suiviId, onAdd }: {
  entries: JournalEntry[]
  suiviId: string
  onAdd: (entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'agent'>) => void
}) {
  const [kindFilter, setKindFilter] = useState<'all' | JournalKind>('all')
  const [themeFilters, setThemeFilters] = useState<Set<AccompagnementTheme>>(new Set())
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function toggleTheme(id: AccompagnementTheme) {
    setThemeFilters(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filtered = entries.filter(e => {
    if (kindFilter !== 'all' && e.kind !== kindFilter) return false
    if (themeFilters.size > 0) {
      if (!e.theme || !themeFilters.has(e.theme)) return false
    }
    return true
  })
  const grouped = useMemo(() => groupByDate([...filtered].reverse()), [filtered])

  const submit = async () => {
    if (!draft.trim()) return
    setSubmitting(true)
    try {
      await addJournalEntryApi(suiviId, { kind: 'NOTE', text: draft.trim(), icon: 'FileText', theme_color: null, theme: null, person_label: null })
      onAdd({ kind: 'NOTE', text: draft.trim(), icon: 'FileText', theme_color: null, theme: null, person_label: null })
      setDraft('')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-(--color-border) shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={15} className="text-(--color-primary)" />
          <p className="text-[14px] font-bold text-(--color-text) flex-1">Journal de bord</p>
          <span className="text-[11px] text-(--color-text-muted) font-semibold">{entries.length} entrées</span>
        </div>
        <div className="flex gap-1.5 flex-wrap mb-2">
          {JOURNAL_KIND_FILTERS.map(f => {
            const on = kindFilter === f.id
            return (
              <button key={f.id} type="button" onClick={() => { setKindFilter(f.id as typeof kindFilter); if (f.id !== 'MESURE') setThemeFilters(new Set()) }}
                className="px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors"
                style={{
                  background: on ? 'var(--color-primary)' : 'var(--color-surface-alt)',
                  color: on ? 'var(--color-on-primary)' : 'var(--color-text-muted)',
                }}
              >
                {f.label}
              </button>
            )
          })}
        </div>
        {kindFilter === 'MESURE' && (
          <div className="flex gap-1.5 flex-wrap mt-2">
            <button type="button" onClick={() => setThemeFilters(new Set())}
              className="px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors border"
              style={themeFilters.size === 0 ? {
                background: 'var(--color-primary)',
                color: 'var(--color-on-primary)',
                borderColor: 'var(--color-primary)',
              } : {
                background: 'transparent',
                color: 'var(--color-text-muted)',
                borderColor: 'var(--color-border)',
              }}
            >
              Tous
            </button>
            {THEMES.map(t => {
              const on = themeFilters.has(t.id)
              return (
                <button key={t.id} type="button" onClick={() => toggleTheme(t.id)}
                  className="px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors border"
                  style={on ? {
                    background: t.color,
                    color: '#fff',
                    borderColor: t.color,
                  } : {
                    background: 'transparent',
                    color: 'var(--color-text-muted)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {grouped.length === 0 && (
          <p className="text-[13px] text-(--color-text-faint) text-center py-8">Aucune entrée.</p>
        )}
        {grouped.map(group => (
          <div key={group.date} className="mb-4">
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-2 sticky top-0 bg-(--color-surface) py-1">
              {group.date}
            </p>
            <div className="relative pl-5">
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-(--color-border)" />
              {group.items.map(e => (
                <div key={e.id} className="relative mb-3">
                  <div className="absolute -left-3 top-1.5 w-3 h-3 rounded-full border-2 bg-(--color-surface)"
                    style={{ borderColor: e.theme_color ?? 'var(--color-primary)' }} />
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <span className="text-[11px] text-(--color-text-muted) font-mono tabular-nums">
                      {new Date(e.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="px-1 py-px rounded text-[10px] font-bold bg-(--color-surface-alt) text-(--color-text-muted)">{e.agent}</span>
                  </div>
                  <p className="text-[12px] text-(--color-text) leading-relaxed whitespace-pre-line">{e.text}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Ajout rapide */}
      <div className="px-3 py-2.5 border-t border-(--color-border) shrink-0">
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !submitting && submit()}
            placeholder="Ajouter une note rapide…"
            className="flex-1 h-9 px-3 rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) text-[13px] outline-none focus:border-(--color-primary) transition-colors"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!draft.trim() || submitting}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
            style={{
              background: draft.trim() ? 'var(--color-primary)' : 'var(--color-surface-alt)',
              color: draft.trim() ? 'var(--color-on-primary)' : 'var(--color-text-faint)',
            }}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Modal clôture ─────────────────────────────────────────────

function ClotureModal({ onConfirm, onClose, saving }: {
  onConfirm: (date: string) => void
  onClose: () => void
  saving: boolean
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl p-6 shadow-xl z-10 bg-(--color-surface)">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[16px] font-bold text-(--color-text)">Clore le suivi</p>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) transition-colors cursor-pointer">
            <X size={16} />
          </button>
        </div>
        <Label className="mb-1.5 block">Date de sortie</Label>
        <input
          type="date" value={date} onChange={e => setDate(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-(--color-text) text-[15px] outline-none focus:border-(--color-primary) transition-colors mb-4"
        />
        <div className="flex gap-2">
          <Button variant="secondary" size="md" onClick={onClose} className="flex-1">Annuler</Button>
          <Button size="md" onClick={() => onConfirm(date)} disabled={!date || saving} icon={<Calendar size={16} />} className="flex-1">
            {saving ? 'Enregistrement…' : 'Confirmer'}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Helpers API ───────────────────────────────────────────────

async function addJournalEntryApi(suiviId: string, entry: {
  kind: JournalKind
  text: string
  icon: string | null
  theme_color: string | null
  theme: AccompagnementTheme | null
  person_label: string | null
}) {
  await fetch(`/api/suivis/${suiviId}/journal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  })
}

// ── Mock data ─────────────────────────────────────────────────

const MOCK_SUIVIS: Record<string, SuiviComplet> = {
  'mock-1': {
    id: 'mock-1', date_debut: '2025-02-10T00:00:00.000Z', date_sortie: null, notes: null,
    personnes: [{ person_id: 'p1', sexe: 'H', tranche_age: 'AGE_25_36', origine: 'HORS_UE', ressources: ['RSA_SOCLE'], notes_accompagnement: null, person: { id: 'p1', alias: 'Marco', first_name: null, last_name: null } }],
    situation_initiale: { mesures: ['JEUNES_MARAUDE_MIXTE'], situation_familiale: 'PERSONNE_SEULE', types_habitat: ['RUE'], zones_stationnement: ['PERPIGNAN'], notes: null },
    situation_finale: null,
  },
  'mock-2': {
    id: 'mock-2', date_debut: '2025-01-15T00:00:00.000Z', date_sortie: null,
    notes: 'Famille roumaine présente sur le département depuis fin 2022. Couple avec 3 enfants (8, 12 et 15 ans), scolarisés à Pia. Présence régulière en maraude et au centre. Priorité : logement durable et accès aux droits. Point d\'attention : renouvellement titre de séjour Karim (expiration juin 2025).',
    personnes: [
      { person_id: 'p2', sexe: 'F', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: ['RSA_SOCLE'], notes_accompagnement: 'Très impliquée dans le suivi. Comprend bien le français à l\'oral. Accompagnements à coordonner avec le centre de santé de Pia.', person: { id: 'p2', alias: null, first_name: 'Fatima', last_name: 'B.' } },
      { person_id: 'p3', sexe: 'H', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: [], notes_accompagnement: 'En recherche active d\'emploi. Bonne maîtrise du français. Motivation forte pour la formation soudure. Titre de séjour à surveiller (expiration juin 2025).', person: { id: 'p3', alias: null, first_name: 'Karim', last_name: 'B.' } },
    ],
    situation_initiale: { mesures: ['FAMILLE_MARAUDE_MIXTE'], situation_familiale: 'COUPLE_AVEC_ENFANT', types_habitat: ['CARAVANE'], zones_stationnement: ['PIA'], notes: 'Caravane vétuste sur terrain privé toléré à Pia. Pas d\'eau courante, raccordement électrique informel. RSA partiel perçu. Aucune couverture santé au démarrage du suivi.' },
    situation_finale: null,
  },
  'mock-3': {
    id: 'mock-3', date_debut: '2024-11-03T00:00:00.000Z', date_sortie: '2025-03-20T00:00:00.000Z', notes: null,
    personnes: [{ person_id: 'p4', sexe: 'H', tranche_age: 'AGE_46_59', origine: 'NATIONALITE_FRANCAISE', ressources: ['POLE_EMPLOI'], notes_accompagnement: null, person: { id: 'p4', alias: 'Luc', first_name: null, last_name: null } }],
    situation_initiale: { mesures: ['EMR'], situation_familiale: 'PERSONNE_SEULE', types_habitat: ['SQUAT'], zones_stationnement: ['PERPIGNAN'], notes: null },
    situation_finale: { ressources: ['POLE_EMPLOI'], situation_finale_logement: 'LOGEMENT_PRIVE', notes: null },
  },
}

const MOCK_ACCOMPAGNEMENTS: Record<string, AccompagnementItem[]> = {
  'mock-2': [
    { id: 'a1', suivi_id: 'mock-2', person_id: 'p2', theme: 'SANTE', groupe: 'acces-droits', mesure: 'CPAM', statut: 'EN_COURS', note: 'CMU déposée le 12/02/2025. En attente de confirmation CPAM. RDV de suivi prévu mi-mars.', created_at: '2025-01-20T10:00:00.000Z', updated_at: '2025-02-12T09:30:00.000Z' },
    { id: 'a2', suivi_id: 'mock-2', person_id: 'p2', theme: 'SANTE', groupe: 'acces-droits', mesure: 'AME', statut: 'TERMINEE', note: 'AME obtenue pour les 3 enfants. Renouvellement à prévoir en janvier 2026.', created_at: '2025-01-20T10:05:00.000Z', updated_at: '2025-02-28T14:00:00.000Z' },
    { id: 'a3', suivi_id: 'mock-2', person_id: 'p2', theme: 'SANTE', groupe: 'prevention', mesure: 'PMI', statut: 'ENGAGEE', note: null, created_at: '2025-02-03T11:00:00.000Z', updated_at: '2025-02-03T11:00:00.000Z' },
    { id: 'a4', suivi_id: 'mock-2', person_id: 'p2', theme: 'LOGEMENT', groupe: 'asll-projet', mesure: 'SIAO', statut: 'EN_COURS', note: 'Demande SIAO déposée le 05/02/2025. Priorité famille nombreuse reconnue. Réponse attendue sous 6 semaines.', created_at: '2025-02-05T09:00:00.000Z', updated_at: '2025-02-10T10:00:00.000Z' },
    { id: 'a5', suivi_id: 'mock-2', person_id: 'p2', theme: 'LOGEMENT', groupe: 'asll-projet', mesure: 'DALO', statut: 'ENGAGEE', note: null, created_at: '2025-02-05T09:10:00.000Z', updated_at: '2025-02-05T09:10:00.000Z' },
    { id: 'a6', suivi_id: 'mock-2', person_id: 'p3', theme: 'INSERTION', groupe: 'orientation', mesure: 'MLJ', statut: 'EN_COURS', note: 'Accompagnement vers formation soudure. RDV MLJ fixé au 25/03/2025. Mobilisation bonne.', created_at: '2025-01-22T14:00:00.000Z', updated_at: '2025-03-01T09:00:00.000Z' },
    { id: 'a7', suivi_id: 'mock-2', person_id: 'p3', theme: 'BUDGET', groupe: 'actions', mesure: 'Normalisation bancaire', statut: 'ENGAGEE', note: 'Compte bancaire à ouvrir. Documentation en cours (titre de séjour, justificatif domicile).', created_at: '2025-02-10T15:00:00.000Z', updated_at: '2025-02-10T15:00:00.000Z' },
    { id: 'a8', suivi_id: 'mock-2', person_id: 'p3', theme: 'MEDIATION', groupe: 'tiers', mesure: 'Préfecture', statut: 'EN_COURS', note: 'Demande de régularisation en cours. Dossier complet déposé le 15/02. Audition prévue avril 2025.', created_at: '2025-02-15T11:00:00.000Z', updated_at: '2025-02-15T11:00:00.000Z' },
  ],
}

const MOCK_JOURNAL: Record<string, JournalEntry[]> = {
  'mock-2': [
    { id: 'j1', suivi_id: 'mock-2', kind: 'CREATION', text: 'Ouverture du dossier · Famille B. · Maraude mixte Pia', icon: 'FileText', theme_color: null, theme: null, person_label: null, agent: 'S. Martin', created_at: '2025-01-15T09:00:00.000Z' },
    { id: 'j2', suivi_id: 'mock-2', kind: 'MESURE', text: 'Fatima B. · Mesure engagée · Santé › Accès aux droits · CPAM', icon: 'FileText', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', agent: 'S. Martin', created_at: '2025-01-20T10:00:00.000Z' },
    { id: 'j3', suivi_id: 'mock-2', kind: 'MESURE', text: 'Fatima B. · Mesure engagée · Santé › Accès aux droits · AME', icon: 'FileText', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', agent: 'S. Martin', created_at: '2025-01-20T10:05:00.000Z' },
    { id: 'j4', suivi_id: 'mock-2', kind: 'MESURE', text: 'Karim B. · Mesure engagée · Insertion › Orientation · MLJ', icon: 'FileText', theme_color: '#4F46E5', theme: 'INSERTION', person_label: 'Karim B.', agent: 'S. Martin', created_at: '2025-01-22T14:00:00.000Z' },
    { id: 'j5', suivi_id: 'mock-2', kind: 'MESURE', text: 'Fatima B. · Mesure engagée · Logement · ASLL › Projet · SIAO', icon: 'FileText', theme_color: '#7C3AED', theme: 'LOGEMENT', person_label: 'Fatima B.', agent: 'L. Dupont', created_at: '2025-02-05T09:00:00.000Z' },
    { id: 'j6', suivi_id: 'mock-2', kind: 'NOTE', text: 'Dossier préfecture constitué. Pièces déposées le 15/02. Récépissé de dépôt obtenu.', icon: null, theme_color: null, theme: null, person_label: 'Karim B.', agent: 'L. Dupont', created_at: '2025-02-15T11:30:00.000Z' },
    { id: 'j7', suivi_id: 'mock-2', kind: 'STATUS', text: 'Fatima B. · Statut → Terminée · Santé › AME\nAME obtenue pour les 3 enfants. Renouvellement à prévoir en janvier 2026.', icon: 'Check', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', agent: 'S. Martin', created_at: '2025-02-28T14:00:00.000Z' },
    { id: 'j8', suivi_id: 'mock-2', kind: 'STATUS', text: 'Karim B. · Statut → En cours · Insertion › MLJ\nAccompagnement vers formation soudure. RDV MLJ fixé au 25/03. Mobilisation bonne.', icon: 'Check', theme_color: '#4F46E5', theme: 'INSERTION', person_label: 'Karim B.', agent: 'S. Martin', created_at: '2025-03-01T09:00:00.000Z' },
    { id: 'j9', suivi_id: 'mock-2', kind: 'STATUS', text: 'Fatima B. · Statut → En cours · Santé › CPAM\nCMU déposée le 12/02. En attente de confirmation CPAM. RDV de suivi prévu mi-mars.', icon: 'Check', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', agent: 'L. Dupont', created_at: '2025-03-05T10:15:00.000Z' },
    { id: 'j10', suivi_id: 'mock-2', kind: 'STATUS', text: 'Karim B. · Statut → En cours · Médiation › Préfecture\nDossier complet déposé le 15/02. Récépissé obtenu. Audition prévue courant avril 2025.', icon: 'Check', theme_color: '#D97706', theme: 'MEDIATION', person_label: 'Karim B.', agent: 'L. Dupont', created_at: '2025-03-10T09:30:00.000Z' },
  ],
}

// ── Page ──────────────────────────────────────────────────────

export default function SuiviDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [suivi, setSuivi] = useState<SuiviComplet | null>(null)
  const [loading, setLoading] = useState(true)
  const [clotureOpen, setClotureOpen] = useState(false)
  const [clotureSaving, setClotureSaving] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)

  // Situation initiale
  const [initMesures, setInitMesures] = useState<string[]>([])
  const [initSituFam, setInitSituFam] = useState<string | null>(null)
  const [initHabitat, setInitHabitat] = useState<string[]>([])
  const [initZones, setInitZones] = useState<string[]>([])
  const [initNotes, setInitNotes] = useState('')
  const [savingInit, setSavingInit] = useState(false)

  // Situation finale (simplifiée)
  const [finLogement, setFinLogement] = useState<string | null>(null)
  const [finRessources, setFinRessources] = useState<string[]>([])
  const [finNotes, setFinNotes] = useState('')
  const [savingFin, setSavingFin] = useState(false)
  const [finDirty, setFinDirty] = useState(false)

  // Onglet personne actif
  const [activePersonIdx, setActivePersonIdx] = useState(0)

  // Accompagnements
  const [accompagnements, setAccompagnements] = useState<AccompagnementItem[]>([])

  // Journal
  const [journal, setJournal] = useState<JournalEntry[]>([])

  const fetchAccompagnements = useCallback(async (suiviData: SuiviComplet) => {
    if (suiviData.id.startsWith('mock-')) {
      setAccompagnements(MOCK_ACCOMPAGNEMENTS[suiviData.id] ?? [])
      return
    }
    const all: AccompagnementItem[] = []
    await Promise.all(
      suiviData.personnes.map(async p => {
        try {
          const res = await fetch(`/api/suivis/${suiviData.id}/personnes/${p.person_id}/accompagnement`)
          if (res.ok) {
            const items: AccompagnementItem[] = await res.json()
            all.push(...items)
          }
        } catch { /* ignore */ }
      })
    )
    setAccompagnements(all)
  }, [])

  useEffect(() => {
    fetch(`/api/suivis/${id}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .catch(() => MOCK_SUIVIS[id] ?? null)
      .then(async (data: SuiviComplet | null) => {
        if (!data?.personnes) { setLoading(false); return }
        setSuivi(data)
        const si = data.situation_initiale
        if (si) {
          setInitMesures(si.mesures); setInitSituFam(si.situation_familiale)
          setInitHabitat(si.types_habitat)
          setInitZones(si.zones_stationnement); setInitNotes(si.notes ?? '')
        }
        const sf = data.situation_finale
        if (sf) {
          setFinLogement(sf.situation_finale_logement)
          setFinRessources(sf.ressources)
          setFinNotes(sf.notes ?? '')
        }
        await fetchAccompagnements(data)
        // Journal
        if (data.id.startsWith('mock-')) {
          setJournal(MOCK_JOURNAL[data.id] ?? [])
        } else {
          try {
            const jr = await fetch(`/api/suivis/${data.id}/journal`)
            if (jr.ok) setJournal(await jr.json())
          } catch { /* ignore */ }
        }
      })
      .finally(() => setLoading(false))
  }, [id, fetchAccompagnements])

  const handleCloture = async (date: string) => {
    setClotureSaving(true)
    try {
      const res = await fetch(`/api/suivis/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date_sortie: date }),
      })
      if (res.ok) {
        const updated = await res.json()
        setSuivi(prev => prev ? { ...prev, date_sortie: updated.date_sortie } : prev)
        setClotureOpen(false)
      }
    } finally { setClotureSaving(false) }
  }

  const handleSaveInitiale = async () => {
    setSavingInit(true)
    try {
      await fetch(`/api/suivis/${id}/situation-initiale`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mesures: initMesures, situation_familiale: initSituFam,
          types_habitat: initHabitat,
          zones_stationnement: initZones, notes: initNotes || null,
        }),
      })
    } finally { setSavingInit(false) }
  }

  const handleSaveFinale = async () => {
    setSavingFin(true)
    try {
      await fetch(`/api/suivis/${id}/situation-finale`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation_finale_logement: finLogement,
          ressources: finRessources,
          notes: finNotes || null,
        }),
      })
      setFinDirty(false)
    } finally { setSavingFin(false) }
  }

  const handleJournalAdd = useCallback((entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'agent'>) => {
    const newEntry: JournalEntry = {
      id: 'local-' + Math.random(),
      suivi_id: id,
      agent: '?',
      created_at: new Date().toISOString(),
      ...entry,
    }
    setJournal(prev => [...prev, newEntry])
  }, [id])

    const contexteSummary = useMemo(() => {
    const parts: string[] = [
      ...initMesures.map(m => MESURE_LABELS[m]).filter(Boolean),
      initSituFam ? SITUATION_FAMILIALE_LABELS[initSituFam] : null,
      ...initHabitat.map(h => HABITAT_LABELS[h]).filter(Boolean),
      ...initZones.map(z => ZONE_LABELS[z]).filter(Boolean),
    ].filter(Boolean) as string[]
    return parts.length > 0 ? parts.join(' · ') : 'Non renseigné'
  }, [initMesures, initSituFam, initHabitat, initZones])


  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-(--color-surface-alt) animate-pulse" />)}
      </div>
    )
  }

  if (!suivi) {
    return (
      <div className="text-center py-20 px-4">
        <p className="text-(--color-text-muted)">Suivi introuvable.</p>
        <Link href="/suivis" className="text-(--color-primary) text-sm font-semibold mt-2 block">Retour à la liste</Link>
      </div>
    )
  }

  const actif = !suivi.date_sortie
  const personLabels = suivi.personnes.map(p => personLabel(p.person))
  const titre = personLabels.length === 0
    ? 'Suivi sans personne'
    : personLabels.slice(0, 2).join(' & ') + (personLabels.length > 2 ? ` +${personLabels.length - 2}` : '')
  const nbJours = daysBetween(suivi.date_debut, suivi.date_sortie)

  const activeP = suivi.personnes[activePersonIdx] ?? suivi.personnes[0]


  return (
    <>
      {/* ── Header sticky ───────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-(--color-surface) border-b border-(--color-border) -mx-4 px-4 py-3 mb-4">
        <div className="flex items-start gap-3">
          <Link href="/suivis" className="w-9 h-9 rounded-xl bg-(--color-surface-alt) flex items-center justify-center text-(--color-text) hover:bg-(--color-border) transition-colors shrink-0 mt-0.5">
            <ChevronLeft size={20} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider">
              Suivi {suivi.personnes.length > 1 ? 'famille' : 'individuel'} · depuis le {formatDate(suivi.date_debut)}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-[16px] sm:text-[18px] font-bold text-(--color-text)">{titre}</p>
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0"
                style={actif
                  ? { background: 'var(--color-success-soft)', color: 'var(--color-success)' }
                  : { background: 'var(--color-surface-alt)', color: 'var(--color-text-muted)' }}
              >
                {actif ? `● Actif · ${nbJours} j` : 'Clos'}
              </span>
            </div>
          </div>
          {actif && (
            <Button variant="secondary" size="sm" icon={<Calendar size={14} />} onClick={() => setClotureOpen(true)} className="shrink-0">
              Clore
            </Button>
          )}
        </div>
      </div>

      {/* ── Contenu 2 colonnes (desktop) ────────────────────── */}
      <div className="lg:grid lg:grid-cols-[1fr_360px] lg:gap-0 lg:-mx-4 lg:h-[calc(100dvh-168px)] lg:overflow-hidden">

        {/* Colonne gauche — formulaire */}
        <div className="lg:h-full lg:overflow-y-auto lg:px-6 px-0 pb-24 lg:pb-8 space-y-8">

          {/* Contexte du suivi */}
          <section>
            <SectionCollapsible title="Contexte du suivi" summary={contexteSummary} defaultOpen={!initSituFam && initMesures.length === 0}>
              <div>
                <Label className="mb-2 block">Type de maraude</Label>
                <MultiGrid options={MESURE_LABELS} value={initMesures} onChange={setInitMesures} cols={2} />
              </div>
              <div>
                <Label className="mb-2 block">Composition familiale</Label>
                <RadioGrid options={SITUATION_FAMILIALE_LABELS} value={initSituFam} onChange={setInitSituFam} cols={2} />
              </div>
              <div>
                <Label className="mb-2 block">Habitat initial</Label>
                <MultiGrid options={HABITAT_LABELS} value={initHabitat} onChange={setInitHabitat} cols={2} />
              </div>
              <div>
                <Label className="mb-2 block">Zones de stationnement</Label>
                <MultiGrid options={ZONE_LABELS} value={initZones} onChange={setInitZones} cols={2} />
              </div>
              <div className="space-y-2">
                <Label className="block">Note libre</Label>
                <Textarea value={initNotes} onChange={e => setInitNotes(e.target.value)} placeholder="Observations, contexte…" rows={3} />
              </div>
              <Button size="md" icon={<Save size={16} />} onClick={handleSaveInitiale} disabled={savingInit}>
                {savingInit ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </SectionCollapsible>
          </section>

          {/* Personnes — onglets */}
          <section>
            <SectionHeader>Personnes · {suivi.personnes.length}</SectionHeader>

            {/* Tabs */}
            {suivi.personnes.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                {suivi.personnes.map((p, i) => {
                  const lbl = personLabel(p.person)
                  const on = i === activePersonIdx
                  const n = accompagnements.filter(a => a.person_id === p.person_id).length
                  return (
                    <button key={p.person_id} type="button" onClick={() => setActivePersonIdx(i)}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-[13px] font-semibold cursor-pointer whitespace-nowrap shrink-0 border transition-colors"
                      style={on ? {
                        background: 'var(--color-primary-soft)',
                        borderColor: 'var(--color-primary)',
                        color: 'var(--color-primary)',
                      } : {
                        background: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    >
                      <span className="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-[10px] shrink-0"
                        style={{ background: on ? 'var(--color-primary)' : 'var(--color-surface-alt)', color: on ? '#fff' : 'var(--color-text-muted)' }}>
                        {initials(lbl)}
                      </span>
                      {lbl}
                      {n > 0 && (
                        <span className="px-1.5 rounded-full text-[10px] font-bold"
                          style={{ background: on ? 'var(--color-primary)' : 'var(--color-surface-alt)', color: on ? '#fff' : 'var(--color-text-muted)' }}>
                          {n}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {activeP && (
              <PersonneOnglet
                key={activeP.person_id}
                p={activeP}
                suiviId={suivi.id}
                accompagnements={accompagnements}
                onAccompagnementAdd={item => setAccompagnements(prev => [...prev, item])}
                onAccompagnementUpdate={(id, data) => setAccompagnements(prev => prev.map(a => a.id === id ? { ...a, ...data } : a))}
                onAccompagnementRemove={id => setAccompagnements(prev => prev.filter(a => a.id !== id))}
                onJournalAdd={handleJournalAdd}
              />
            )}
          </section>

          {/* Situation finale — simplifiée */}
          <section>
            <SectionHeader>Situation finale</SectionHeader>
            {!actif && (
              <div className="mb-2 px-1">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'var(--color-surface-alt)', color: 'var(--color-text-muted)' }}>
                  Suivi clos le {formatDate(suivi.date_sortie!)}
                </span>
              </div>
            )}
            <div className="space-y-2">
              <Volet title="Logement de sortie" count={finLogement ? 1 : 0}>
                <RadioGrid options={LOGEMENT_FINAL_LABELS} value={finLogement} onChange={v => { setFinLogement(v); setFinDirty(true) }} cols={2} />
              </Volet>
              <Volet title="Ressources finales" count={finRessources.length}>
                <MultiGrid options={RESSOURCE_LABELS} value={finRessources} onChange={v => { setFinRessources(v); setFinDirty(true) }} cols={2} />
              </Volet>
              <div className="px-1 pt-2 space-y-2">
                <Label className="block">Bilan de clôture</Label>
                <Textarea value={finNotes} onChange={e => { setFinNotes(e.target.value); setFinDirty(true) }} placeholder="Synthèse du parcours, points d'attention, suite…" rows={3} />
              </div>
            </div>
          </section>

          {/* Bouton flottant sticky — desktop uniquement */}
          {finDirty && (
            <div className="hidden lg:flex justify-end sticky bottom-4 pt-2">
              <button
                type="button"
                onClick={handleSaveFinale}
                disabled={savingFin}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-xl shadow-lg text-[13px] font-bold cursor-pointer disabled:opacity-60 transition-all"
                style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
              >
                <Save size={15} />
                {savingFin ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          )}
        </div>

        {/* Colonne droite — Journal (desktop uniquement) */}
        <div className="hidden lg:flex flex-col border-l border-(--color-border) bg-(--color-surface) lg:h-full">
          <JournalBord entries={journal} suiviId={suivi.id} onAdd={handleJournalAdd} />
        </div>
      </div>

      {/* Bouton flottant — Enregistrer situation finale */}
      {finDirty && (
        <div className="lg:hidden fixed bottom-6 right-4 z-30">
          <button
            type="button"
            onClick={handleSaveFinale}
            disabled={savingFin}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-xl shadow-lg text-[13px] font-bold cursor-pointer disabled:opacity-60 transition-all"
            style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
          >
            <Save size={15} />
            {savingFin ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      )}

      {/* FAB Journal — mobile uniquement */}
      <button
        type="button"
        onClick={() => setJournalOpen(true)}
        className={`lg:hidden fixed ${finDirty ? 'bottom-18' : 'bottom-6'} right-4 z-30 w-14 h-14 rounded-full shadow-lg flex items-center justify-center`}
        style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
        aria-label="Ouvrir le journal"
      >
        <BookOpen size={22} />
        {journal.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center"
            style={{ background: 'var(--color-success)', color: '#fff' }}>
            {journal.length > 9 ? '9+' : journal.length}
          </span>
        )}
      </button>

      {/* Drawer journal — mobile */}
      {journalOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex flex-col">
          <div className="absolute inset-0 bg-black/40" onClick={() => setJournalOpen(false)} />
          <div className="relative mt-auto w-full bg-(--color-surface) rounded-t-2xl shadow-2xl flex flex-col" style={{ maxHeight: '85vh' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-(--color-border) shrink-0">
              <p className="text-[14px] font-bold text-(--color-text)">Journal de bord</p>
              <button onClick={() => setJournalOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <JournalBord entries={journal} suiviId={suivi.id} onAdd={handleJournalAdd} />
            </div>
          </div>
        </div>
      )}

      {clotureOpen && (
        <ClotureModal onConfirm={handleCloture} onClose={() => setClotureOpen(false)} saving={clotureSaving} />
      )}
    </>
  )
}
