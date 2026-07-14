'use client'
import { useEffect, useCallback, useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import {
  ChevronLeft, ChevronRight, ChevronDown, Save, X, Calendar, Plus, Check,
  FileText, BookOpen, Lock,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { useReferentiel } from '@/lib/hooks/useReferentiel'
import { ZoneMultiCombobox } from '@/components/ui/ZoneCombobox'
import type { JournalKind } from '@prisma/client'

// ── Libellés FR ──────────────────────────────────────────────

const ORIGINE_LABELS: Record<string, string> = {
  NATIONALITE_FRANCAISE: 'Française', UE: 'UE', HORS_UE: 'Hors UE',
  ORIGINE_DEPARTEMENT: 'Dept. 66', AUTRE_DEPARTEMENT: 'Autre département',
}

const toOptions = (labels: Record<string, string>): { id: string; label: string }[] =>
  Object.entries(labels).map(([id, label]) => ({ id, label }))
const SEXE_OPTIONS = toOptions({ H: 'Homme', F: 'Femme' })
const ORIGINE_OPTIONS = toOptions(ORIGINE_LABELS)

// ── Référentiel mesures d'accompagnement ─────────────────────

type MesureRef = { id: string; label: string }
type CategorieRef = { id: string; label: string; situation_finale: boolean; mesures: MesureRef[] }
type ThemeRef = { id: string; label: string; color: string | null; categories: CategorieRef[] }

function findMesureContext(themes: ThemeRef[], mesureId: string) {
  for (const theme of themes) {
    for (const categorie of theme.categories) {
      const mesure = categorie.mesures.find(m => m.id === mesureId)
      if (mesure) return { theme, categorie, mesure }
    }
  }
  return undefined
}

// Statut de mesure (référentiel admin-configurable)
type StatutRef = {
  id: string
  label: string
  color: string | null
  sort_order: number
  is_default: boolean
  is_terminal: boolean
}

const JOURNAL_KIND_FILTERS = [
  { id: 'all' as const,    label: 'Tout' },
  { id: 'MESURE' as const, label: 'Mesures' },
  { id: 'STATUS' as const, label: 'Statuts' },
  { id: 'NOTE' as const,   label: 'Notes' },
]

// ── Types ─────────────────────────────────────────────────────

type ReferentielItem = { id: string; label: string }

type SituationSnapshot = {
  moment: 'INITIALE' | 'FINALE'
  logements: ReferentielItem[]
  ressources: ReferentielItem[]
  situation_familiale_id: string | null
  zones_stationnement: ReferentielItem[]
  mesures: { id: string }[]
  notes: string | null
}

type SuiviPersonne = {
  person_id: string
  sexe: string | null
  tranche_age_id: string | null
  origine: string | null
  notes_accompagnement: string | null
  person: { id: string; alias: string | null; first_name: string | null; last_name: string | null }
  situations: SituationSnapshot[]
}

type SuiviComplet = {
  id: string
  date_debut: string
  date_sortie: string | null
  types_maraude: ReferentielItem[]
  notes: string | null
  personnes: SuiviPersonne[]
}

type AccompagnementItem = {
  id: string
  suivi_id: string
  person_id: string
  mesure_id: string
  mesure: {
    id: string
    label: string
    archived: boolean
    categorie: { id: string; label: string; archived: boolean; theme: { id: string; label: string; color: string | null; archived: boolean } }
  }
  statut: StatutRef
  note: string | null
  created_at: string
  updated_at: string
}

function isArchivedAccompagnement(item: AccompagnementItem): boolean {
  return item.mesure.archived || item.mesure.categorie.archived || item.mesure.categorie.theme.archived
}

type JournalEntry = {
  id: string
  suivi_id: string
  kind: JournalKind
  text: string
  icon: string | null
  theme_color: string | null
  theme: string | null
  person_label: string | null
  utilisateur: { prenom: string; nom: string } | null
  created_at: string
}

// ── Utilitaires ───────────────────────────────────────────────

function personLabel(p: SuiviPersonne['person']): string {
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
  options: { id: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; cols?: number
}) {
  const colClass = { 2: 'grid-cols-2', 3: 'grid-cols-3' }[cols] ?? 'grid-cols-2'
  return (
    <div className={`grid ${colClass} gap-2`}>
      {options.map(({ id: key, label: lbl }) => (
        <Chip key={key} label={lbl} active={value.includes(key)}
          onClick={() => onChange(value.includes(key) ? value.filter(v => v !== key) : [...value, key])} />
      ))}
    </div>
  )
}

function RadioGrid({ options, value, onChange, cols = 2 }: {
  options: { id: string; label: string }[]; value: string | null; onChange: (v: string | null) => void; cols?: number
}) {
  const colClass = { 2: 'grid-cols-2', 3: 'grid-cols-3' }[cols] ?? 'grid-cols-2'
  return (
    <div className={`grid ${colClass} gap-2`}>
      {options.map(({ id: key, label: lbl }) => (
        <Chip key={key} label={lbl} active={value === key}
          onClick={() => onChange(value === key ? null : key)} />
      ))}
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

function MesurePill({ label, states, onEngage, onClickActive }: {
  label: string
  states: AccompagnementItem[]
  onEngage: () => void
  onClickActive: () => void
}) {
  const isOn = states.length > 0
  const primary = isOn
    ? states.slice().sort((a, b) => a.statut.sort_order - b.statut.sort_order)[0]
    : null
  const statut = primary?.statut ?? null
  const color = statut?.color ?? 'var(--color-text-muted)'
  const archived = !!primary && isArchivedAccompagnement(primary)
  return (
    <button
      type="button"
      onClick={isOn ? onClickActive : onEngage}
      title={isOn ? (archived ? `${statut?.label} — mesure archivée, consultation seule` : `${statut?.label} — clic pour mettre à jour`) : 'Engager cette mesure'}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors border',
        archived && 'border-dashed opacity-70',
      )}
      style={isOn ? {
        background: color + '15',
        borderColor: color,
        color: color,
      } : {
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        color: 'var(--color-text)',
      }}
    >
      {isOn ? (
        archived
          ? <Lock size={10} className="shrink-0" />
          : <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
      ) : (
        <Plus size={11} className="opacity-50 shrink-0" />
      )}
      {label}
      {isOn && primary?.statut.is_terminal && <Check size={11} className="shrink-0" />}
      {states.length > 1 && (
        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold" style={{ background: color, color: '#fff' }}>
          {states.length}
        </span>
      )}
    </button>
  )
}

// Injecte dans le référentiel actif les mesures archivées déjà actionnées, pour qu'elles restent consultables.
function withArchivedMesures(themes: ThemeRef[], accompagnements: AccompagnementItem[], personId: string): ThemeRef[] {
  const merged = themes.map(t => ({ ...t, categories: t.categories.map(c => ({ ...c, mesures: [...c.mesures] })) }))

  accompagnements
    .filter(a => a.person_id === personId && isArchivedAccompagnement(a))
    .forEach(a => {
      const { mesure: m } = a
      let theme = merged.find(t => t.id === m.categorie.theme.id)
      if (!theme) {
        theme = { id: m.categorie.theme.id, label: m.categorie.theme.label, color: m.categorie.theme.color, categories: [] }
        merged.push(theme)
      }
      let categorie = theme.categories.find(c => c.id === m.categorie.id)
      if (!categorie) {
        categorie = { id: m.categorie.id, label: m.categorie.label, situation_finale: false, mesures: [] }
        theme.categories.push(categorie)
      }
      if (!categorie.mesures.some(x => x.id === m.id)) categorie.mesures.push({ id: m.id, label: m.label })
    })

  return merged
}

function AccompagnementMatrix({ personId, themes: activeThemes, accompagnements, onEngage, onClickActive }: {
  personId: string
  themes: ThemeRef[]
  accompagnements: AccompagnementItem[]
  onEngage: (mesureId: string) => void
  onClickActive: (mesureId: string) => void
}) {
  const [activeThemeId, setActiveThemeId] = useState<string | null>(null)
  const themes = useMemo(() => withArchivedMesures(activeThemes, accompagnements, personId), [activeThemes, accompagnements, personId])
  const theme = themes.find(t => t.id === activeThemeId) ?? themes[0]

  const countByTheme = useMemo(() => {
    const c: Record<string, number> = {}
    themes.forEach(t => {
      c[t.id] = accompagnements.filter(a => a.person_id === personId && a.mesure.categorie.theme.id === t.id).length
    })
    return c
  }, [themes, accompagnements, personId])

  const findItems = (mesureId: string) =>
    accompagnements.filter(a => a.person_id === personId && a.mesure.id === mesureId)

  if (!theme) {
    return <p className="text-[12px] text-(--color-text-muted)">Aucune catégorie d'accompagnement configurée.</p>
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {themes.map(t => {
          const on = theme.id === t.id
          const n = countByTheme[t.id] ?? 0
          const color = t.color ?? 'var(--color-text-muted)'
          return (
            <button key={t.id} type="button" onClick={() => setActiveThemeId(t.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer border transition-colors"
              style={on ? {
                background: color + '15',
                borderColor: color,
                color: color,
              } : {
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              {t.label}
              {n > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                  style={{ background: on ? color : 'var(--color-surface-alt)', color: on ? '#fff' : 'var(--color-text-muted)' }}>
                  {n}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="space-y-3">
        {theme.categories.map((cat, gi) => (
          <div key={cat.id}>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: theme.color ?? 'var(--color-text-muted)' }} />
              <span className="text-[11px] font-bold text-(--color-text) uppercase tracking-wide">{cat.label}</span>
              <div className="flex-1 h-px bg-(--color-border)" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat.mesures.map(mesure => (
                <MesurePill key={mesure.id}
                  label={mesure.label}
                  states={findItems(mesure.id)}
                  onEngage={() => onEngage(mesure.id)}
                  onClickActive={() => onClickActive(mesure.id)}
                />
              ))}
            </div>
            {gi < theme.categories.length - 1 && <div className="mt-3" />}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Popover mise à jour mesure ────────────────────────────────

function MesureAttemptList({ items, onSelect, canEngageAnother, onEngageAnother, onClose }: {
  items: AccompagnementItem[]
  onSelect: (item: AccompagnementItem) => void
  canEngageAnother: boolean
  onEngageAnother: () => void
  onClose: () => void
}) {
  return (
    <>
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-3">{items.length} tentatives</p>
        <div className="space-y-2">
          {items.map((item, i) => {
            const statut = item.statut
            const color = statut.color ?? 'var(--color-text-muted)'
            return (
              <button key={item.id} type="button" onClick={() => onSelect(item)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) hover:border-(--color-primary) transition-colors text-left cursor-pointer">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-(--color-text)">Tentative {i + 1}</span>
                    <span className="text-[11px] font-semibold" style={{ color }}>{statut.label}</span>
                  </div>
                  <p className="text-[11px] text-(--color-text-muted) mt-0.5 truncate">
                    {formatDate(item.created_at)}{item.note?.trim() ? ` · ${item.note.trim()}` : ''}
                  </p>
                </div>
                <ChevronRight size={16} className="text-(--color-text-faint) shrink-0" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex gap-2 px-5 py-4 border-t border-(--color-border) bg-(--color-surface)">
        {canEngageAnother && (
          <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={onEngageAnother}>Nouvelle tentative</Button>
        )}
        <div className="flex-1" />
        <Button variant="secondary" size="sm" onClick={onClose}>Fermer</Button>
      </div>
    </>
  )
}

function MesureAttemptDetail({ item, statuts, attemptLabel, onBack, canEngageAnother, onUpdate, onRemove, onEngageAnother, onClose }: {
  item: AccompagnementItem
  statuts: StatutRef[]
  attemptLabel: string | null
  onBack: (() => void) | null
  canEngageAnother: boolean
  onUpdate: (statutId: string, note: string) => void
  onRemove: () => void
  onEngageAnother: () => void
  onClose: () => void
}) {
  const [statutId, setStatutId] = useState<string>(item.statut.id)
  const [note, setNote] = useState(item.note ?? '')
  const readOnly = isArchivedAccompagnement(item)
  const canRemove = item.statut.is_default && !item.note?.trim()

  return (
    <>
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {onBack && (
          <button type="button" onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-(--color-text-muted) hover:text-(--color-text) cursor-pointer bg-transparent border-none p-0">
            <ChevronLeft size={14} /> Retour à l&apos;historique
          </button>
        )}
        {attemptLabel && (
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wider">{attemptLabel}</p>
        )}
        {readOnly && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-(--color-surface-alt) text-[12px] font-semibold text-(--color-text-muted)">
            <Lock size={13} className="shrink-0" />
            Mesure archivée — consultation uniquement
          </div>
        )}
        <div>
          <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-2">Statut</p>
          <div className="flex flex-wrap gap-2">
            {statuts.map(s => {
              const on = statutId === s.id
              const color = s.color ?? 'var(--color-text-muted)'
              return (
                <button key={s.id} type="button" disabled={readOnly} onClick={() => setStatutId(s.id)}
                  className={cn(
                    'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors',
                    readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                  )}
                  style={on ? {
                    background: color + '15', borderColor: color, color: color,
                  } : {
                    background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)',
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                  {s.label}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <Label className="mb-1.5 block">Note d&apos;accompagnement</Label>
          <Textarea value={note} onChange={e => setNote(e.target.value)} disabled={readOnly}
            placeholder="Précisions, démarches en cours, prochaine étape…" rows={4} />
        </div>
        <div className="p-3 rounded-xl border border-(--color-border) bg-(--color-surface-alt) text-[12px] space-y-2">
          <div>
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider mb-1.5">Métadonnées</p>
            <p className="text-(--color-text-muted)">Engagée le <span className="font-semibold text-(--color-text)">{formatDate(item.created_at)}</span></p>
          </div>
          {!readOnly && canEngageAnother && (
            <button type="button" onClick={onEngageAnother}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-(--color-primary) hover:underline cursor-pointer bg-transparent border-none p-0">
              <Plus size={13} /> Nouvelle tentative
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2 px-5 py-4 border-t border-(--color-border) bg-(--color-surface)">
        {readOnly ? (
          <Button variant="secondary" size="sm" onClick={onClose} className="flex-1">Fermer</Button>
        ) : (
          <>
            <Button variant="danger" size="sm" icon={<X size={14} />} onClick={onRemove} disabled={!canRemove}
              title={canRemove ? undefined : 'Impossible de retirer : le statut a évolué ou une note a été ajoutée'}>
              Retirer
            </Button>
            <div className="flex-1" />
            <Button variant="secondary" size="sm" onClick={onClose}>Annuler</Button>
            <Button size="sm" icon={<Check size={14} />} onClick={() => onUpdate(statutId, note)}>Enregistrer</Button>
          </>
        )}
      </div>
    </>
  )
}

function MesurePopover({ items, statuts, personLabel: personLabelProp, onClose, onUpdate, onRemove, onEngageAnother }: {
  items: AccompagnementItem[]
  statuts: StatutRef[]
  personLabel: string
  onClose: () => void
  onUpdate: (itemId: string, statutId: string, note: string) => void
  onRemove: (itemId: string) => void
  onEngageAnother: () => Promise<AccompagnementItem>
}) {
  const [selected, setSelected] = useState<AccompagnementItem | null>(() => items.length === 1 ? items[0] : null)
  const first = items[0]
  const theme = first.mesure.categorie.theme
  const themeColor = theme.color ?? 'var(--color-text-muted)'
  const canEngageAnother = !isArchivedAccompagnement(first)
  // Inclut l'entrée nouvellement créée même si `items` (prop dérivée du parent) n'a pas encore été rafraîchi.
  const allItems = selected && !items.some(i => i.id === selected.id) ? [...items, selected] : items

  const handleEngageAnother = async () => {
    const created = await onEngageAnother()
    setSelected(created)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-sm sm:max-w-md h-full bg-(--color-surface) flex flex-col shadow-2xl">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-(--color-border)">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: themeColor + '22', color: themeColor }}>
            <FileText size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wider">
              {personLabelProp ? `${personLabelProp} · ` : ''}{theme.label} › {first.mesure.categorie.label}
            </p>
            <p className="text-[16px] font-bold text-(--color-text) leading-tight">{first.mesure.label}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-(--color-text-muted) hover:bg-(--color-surface-alt) cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {selected ? (
          <MesureAttemptDetail
            key={selected.id}
            item={selected}
            statuts={statuts}
            attemptLabel={allItems.length > 1 ? `Tentative ${allItems.findIndex(i => i.id === selected.id) + 1}/${allItems.length}` : null}
            onBack={allItems.length > 1 ? () => setSelected(null) : null}
            canEngageAnother={canEngageAnother}
            onUpdate={(statutId, note) => { onUpdate(selected.id, statutId, note); onClose() }}
            onRemove={() => { onRemove(selected.id); onClose() }}
            onEngageAnother={handleEngageAnother}
            onClose={onClose}
          />
        ) : (
          <MesureAttemptList
            items={items}
            onSelect={setSelected}
            canEngageAnother={canEngageAnother}
            onEngageAnother={handleEngageAnother}
            onClose={onClose}
          />
        )}
      </div>
    </div>,
    document.body
  )
}

// ── Panneau comparatif Évolution de la situation ──────────────

function SituationEvolution({ initiale, finale, situationsFamiliales }: {
  initiale: SituationSnapshot | null
  finale: SituationSnapshot | null
  situationsFamiliales: ReferentielItem[]
}) {
  if (!initiale && !finale) return null
  const hasFinale = !!finale
  const famLabel = (id: string | null | undefined) =>
    id ? (situationsFamiliales.find(s => s.id === id)?.label ?? '—') : '—'
  const listLabel = (items: ReferentielItem[] | undefined) =>
    items && items.length ? items.map(i => i.label).join(', ') : '—'

  const rows = [
    { label: 'Composition', before: famLabel(initiale?.situation_familiale_id), after: famLabel(finale?.situation_familiale_id) },
    { label: 'Logement',    before: listLabel(initiale?.logements),             after: listLabel(finale?.logements) },
    { label: 'Ressources',  before: listLabel(initiale?.ressources),            after: listLabel(finale?.ressources) },
    { label: 'Zones',       before: listLabel(initiale?.zones_stationnement),   after: listLabel(finale?.zones_stationnement) },
  ]

  return (
    <div className="border border-(--color-border) rounded-xl overflow-hidden mt-2">
      <div className="px-3 py-2.5 bg-(--color-surface-alt) border-b border-(--color-border)">
        <span className="text-[11px] font-bold text-(--color-text-muted) uppercase tracking-wider">Évolution de la situation</span>
      </div>
      <div className="divide-y divide-(--color-border)">
        <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 px-3 py-1.5 text-[10px] font-bold text-(--color-text-faint) uppercase tracking-wide">
          <span></span><span>À l&apos;ouverture</span><span>À la clôture</span><span className="w-4" />
        </div>
        {rows.map(row => {
          const changed = hasFinale && row.before !== row.after
          return (
            <div key={row.label} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 px-3 py-2 items-center">
              <span className="text-[12px] font-semibold text-(--color-text)">{row.label}</span>
              <span className="text-[12px] text-(--color-text-muted) truncate" title={row.before}>{row.before}</span>
              <span className={cn('text-[12px] truncate', changed ? 'font-semibold text-(--color-text)' : 'text-(--color-text-muted)')} title={row.after}>{row.after}</span>
              <span className="w-4 flex justify-center">
                {changed && <Check size={13} className="text-(--color-success)" />}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── PersonneOnglet ─────────────────────────────────────────────

function PersonneOnglet({ p, suiviId, isMock, logements, ressources, trancheAges, situationsFamiliales, themes, statuts, accompagnements, onAccompagnementAdd, onAccompagnementUpdate, onAccompagnementRemove, onJournalAdd }: {
  p: SuiviPersonne
  suiviId: string
  isMock: boolean
  logements: ReferentielItem[]
  ressources: ReferentielItem[]
  trancheAges: ReferentielItem[]
  situationsFamiliales: ReferentielItem[]
  themes: ThemeRef[]
  statuts: StatutRef[]
  accompagnements: AccompagnementItem[]
  onAccompagnementAdd: (item: AccompagnementItem) => void
  onAccompagnementUpdate: (id: string, data: Partial<AccompagnementItem>) => void
  onAccompagnementRemove: (id: string) => void
  onJournalAdd: (entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'utilisateur'>) => void
}) {
  // Snapshots dérivés du tableau situations
  const initiale = p.situations.find(s => s.moment === 'INITIALE') ?? null
  const finale = p.situations.find(s => s.moment === 'FINALE') ?? null

  // Identité
  const [sexe, setSexe] = useState<string | null>(p.sexe)
  const [tranche, setTranche] = useState<string | null>(p.tranche_age_id)
  const [origine, setOrigine] = useState<string | null>(p.origine)
  const [saving, setSaving] = useState(false)

  // Situation initiale par personne
  const [initLogementIds, setInitLogementIds] = useState<string[]>(
    initiale?.logements.map(l => l.id) ?? []
  )
  const [initRessourceIds, setInitRessourceIds] = useState<string[]>(
    initiale?.ressources.map(r => r.id) ?? []
  )
  const [initSituFam, setInitSituFam] = useState<string | null>(
    initiale?.situation_familiale_id ?? null
  )
  const [initZones, setInitZones] = useState<ReferentielItem[]>(
    initiale?.zones_stationnement ?? []
  )
  const [initNotes, setInitNotes] = useState(initiale?.notes ?? '')
  const [savingInit, setSavingInit] = useState(false)

  // Situation finale par personne
  const [finLogementIds, setFinLogementIds] = useState<string[]>(
    finale?.logements.map(l => l.id) ?? []
  )
  const [finRessourceIds, setFinRessourceIds] = useState<string[]>(
    finale?.ressources.map(r => r.id) ?? []
  )
  const [finMesureIds, setFinMesureIds] = useState<string[]>(
    finale?.mesures.map(m => m.id) ?? []
  )
  const [finNotes, setFinNotes] = useState(finale?.notes ?? '')
  const [savingFin, setSavingFin] = useState(false)
  const [finDirty, setFinDirty] = useState(false)

  const [popoverMesureId, setPopoverMesureId] = useState<string | null>(null)
  const popoverItems = useMemo(
    () => popoverMesureId ? accompagnements.filter(a => a.person_id === p.person_id && a.mesure.id === popoverMesureId) : [],
    [accompagnements, popoverMesureId, p.person_id],
  )
  const defaultStatut = useMemo(() => statuts.find(s => s.is_default) ?? statuts[0] ?? null, [statuts])
  const [notesAccomp, setNotesAccomp] = useState(p.notes_accompagnement ?? '')

  const label = personLabel(p.person)
  const metaSummary = [
    sexe ? (sexe === 'H' ? 'H' : sexe === 'F' ? 'F' : 'Autre') : null,
    tranche ? trancheAges.find(t => t.id === tranche)?.label : null,
    origine ? ORIGINE_LABELS[origine] : null,
  ].filter(Boolean).join(' · ')

  const initSummary = [
    initSituFam ? situationsFamiliales.find(s => s.id === initSituFam)?.label : null,
    initLogementIds.length > 0 ? `${initLogementIds.length} logement(s)` : null,
    initZones.length > 0 ? initZones.map(z => z.label).join(', ') : null,
  ].filter(Boolean).join(' · ') || 'Non renseignée'

  // Catégories de mesures marquées « situation finale » (via /admin/accompagnement)
  const situationFinaleThemes = useMemo(
    () => themes
      .map(t => ({ ...t, categories: t.categories.filter(c => c.situation_finale) }))
      .filter(t => t.categories.length > 0),
    [themes],
  )

  const finSummary = [
    finLogementIds.length > 0 ? `${finLogementIds.length} logement(s)` : null,
    finRessourceIds.length > 0 ? `${finRessourceIds.length} ressource(s)` : null,
    finMesureIds.length > 0 ? `${finMesureIds.length} mesure(s)` : null,
  ].filter(Boolean).join(' · ') || 'Non renseignée'

  const personAccompagnements = accompagnements.filter(a => a.person_id === p.person_id)
  const countAccompagnements = personAccompagnements.length

  const handleSaveIdentite = async () => {
    setSaving(true)
    try {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sexe, tranche_age_id: tranche, origine }),
      })
    } finally { setSaving(false) }
  }

  const handleSaveNotes = async () => {
    if (!isMock) {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes_accompagnement: notesAccomp || null }),
      })
    }
  }

  const handleSaveInitiale = async () => {
    if (isMock) return
    setSavingInit(true)
    try {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}/situation-initiale`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logement_ids: initLogementIds,
          ressource_ids: initRessourceIds,
          situation_familiale_id: initSituFam,
          zones_stationnement: initZones.map(z => z.id),
          notes: initNotes || null,
        }),
      })
    } finally { setSavingInit(false) }
  }

  const handleSaveFinale = async () => {
    if (isMock) { setFinDirty(false); return }
    setSavingFin(true)
    try {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}/situation-finale`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logement_ids: finLogementIds,
          ressource_ids: finRessourceIds,
          mesure_ids: finMesureIds,
          notes: finNotes || null,
        }),
      })
      setFinDirty(false)
    } finally { setSavingFin(false) }
  }

  const handleEngage = async (mesureId: string) => {
    const ctx = findMesureContext(themes, mesureId)
    if (!ctx) throw new Error('Mesure introuvable dans le référentiel actif')
    const now = new Date().toISOString()
    if (!defaultStatut) throw new Error('Aucun statut de mesure configuré')
    const localItem: AccompagnementItem = {
      id: crypto.randomUUID(), suivi_id: suiviId, person_id: p.person_id,
      mesure_id: mesureId,
      mesure: { id: ctx.mesure.id, label: ctx.mesure.label, archived: false, categorie: { id: ctx.categorie.id, label: ctx.categorie.label, archived: false, theme: { id: ctx.theme.id, label: ctx.theme.label, color: ctx.theme.color, archived: false } } },
      statut: defaultStatut, note: null,
      created_at: now, updated_at: now,
    }
    const journalPayload = {
      kind: 'MESURE' as const,
      text: `${label} · Mesure engagée · ${ctx.theme.label} › ${ctx.categorie.label} · ${ctx.mesure.label}`,
      icon: 'FileText',
      theme_color: ctx.theme.color,
      theme: ctx.theme.id,
      person_label: label,
    }
    if (isMock) {
      onAccompagnementAdd(localItem)
      onJournalAdd(journalPayload)
      return localItem
    }
    const res = await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mesure_id: mesureId }),
    })
    const item: AccompagnementItem = res.ok ? await res.json() : localItem
    onAccompagnementAdd(item)
    if (res.ok) await addJournalEntryApi(suiviId, journalPayload)
    onJournalAdd(journalPayload)
    return item
  }

  const handleUpdate = async (itemId: string, statutId: string, note: string) => {
    const item = accompagnements.find(a => a.id === itemId)
    if (!item) return
    const newStatut = statuts.find(s => s.id === statutId) ?? item.statut
    onAccompagnementUpdate(item.id, { statut: newStatut, note: note || null })
    if (statutId !== item.statut.id) {
      const theme = item.mesure.categorie.theme
      const journalPayload = {
        kind: 'STATUS' as const,
        text: `${label} · Statut → ${newStatut.label} · ${theme.label} › ${item.mesure.label}${note.trim() ? `\n${note.trim()}` : ''}`,
        icon: 'Check',
        theme_color: theme.color,
        theme: theme.id,
        person_label: label,
      }
      onJournalAdd(journalPayload)
      if (!isMock) {
        const res = await fetch(
          `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${item.id}`,
          { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut_id: statutId, note: note || null }) }
        )
        if (res.ok) await addJournalEntryApi(suiviId, journalPayload)
      }
    } else if (!isMock) {
      await fetch(
        `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${item.id}`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut_id: statutId, note: note || null }) }
      )
    }
  }

  const handleRemove = async (itemId: string) => {
    const item = accompagnements.find(a => a.id === itemId)
    if (!item) return
    if (!item.statut.is_default || item.note?.trim()) return
    const theme = item.mesure.categorie.theme
    const journalPayload = {
      kind: 'STATUS' as const,
      text: `${label} · Mesure retirée · ${theme.label} › ${item.mesure.label}`,
      icon: 'X',
      theme_color: theme.color,
      theme: theme.id,
      person_label: label,
    }
    if (isMock) {
      onAccompagnementRemove(item.id)
      onJournalAdd(journalPayload)
      return
    }
    const res = await fetch(
      `/api/suivis/${suiviId}/personnes/${p.person_id}/accompagnement/${item.id}`,
      { method: 'DELETE' }
    )
    if (!res.ok) return
    onAccompagnementRemove(item.id)
    onJournalAdd(journalPayload)
    await addJournalEntryApi(suiviId, journalPayload)
  }

  return (
    <>
      <CollapsibleBlock
        title="Identité"
        summary={metaSummary || 'Non renseignée'}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <div>
            <Label className="mb-1.5 block">Sexe</Label>
            <RadioGrid options={SEXE_OPTIONS} value={sexe} onChange={setSexe} cols={2} />
          </div>
          <div>
            <Label className="mb-1.5 block">Tranche d&apos;âge</Label>
            {trancheAges.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <RadioGrid options={trancheAges} value={tranche} onChange={setTranche} cols={3} />
            }
          </div>
          <div>
            <Label className="mb-1.5 block">Origine</Label>
            <RadioGrid options={ORIGINE_OPTIONS} value={origine} onChange={setOrigine} cols={2} />
          </div>
          <Button size="sm" icon={<Save size={14} />} onClick={handleSaveIdentite} disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </div>
      </CollapsibleBlock>

      <SituationEvolution
        initiale={initiale}
        finale={finale}
        situationsFamiliales={situationsFamiliales}
      />

      <CollapsibleBlock
        title="Situation initiale"
        summary={initSummary}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <div>
            <Label className="mb-1.5 block">Logement</Label>
            {logements.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <MultiGrid options={logements} value={initLogementIds} onChange={setInitLogementIds} cols={2} />
            }
          </div>
          <div>
            <Label className="mb-1.5 block">Ressources (type)</Label>
            {ressources.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <MultiGrid options={ressources} value={initRessourceIds} onChange={setInitRessourceIds} cols={2} />
            }
          </div>
          <div>
            <Label className="mb-1.5 block">Composition familiale</Label>
            {situationsFamiliales.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <RadioGrid options={situationsFamiliales} value={initSituFam} onChange={setInitSituFam} cols={2} />
            }
          </div>
          <div>
            <Label className="mb-1.5 block">Zones de stationnement</Label>
            <ZoneMultiCombobox value={initZones} onChange={setInitZones} placeholder="Rechercher ou créer une zone…" />
          </div>
          <div>
            <Label className="mb-1.5 block">Note libre</Label>
            <Textarea value={initNotes} onChange={e => setInitNotes(e.target.value)} placeholder="Contexte, observations…" rows={2} />
          </div>
          <Button size="sm" icon={<Save size={14} />} onClick={handleSaveInitiale} disabled={savingInit || isMock}>
            {savingInit ? 'Enregistrement…' : 'Enregistrer'}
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
          themes={themes}
          accompagnements={accompagnements}
          onEngage={handleEngage}
          onClickActive={setPopoverMesureId}
        />
      </CollapsibleBlock>

      <CollapsibleBlock
        title="Situation finale"
        summary={finSummary}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <div>
            <Label className="mb-1.5 block">Logement de sortie</Label>
            {logements.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <MultiGrid options={logements} value={finLogementIds} onChange={v => { setFinLogementIds(v); setFinDirty(true) }} cols={2} />
            }
          </div>
          <div>
            <Label className="mb-1.5 block">Ressources à la sortie</Label>
            {ressources.length === 0
              ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
              : <MultiGrid options={ressources} value={finRessourceIds} onChange={v => { setFinRessourceIds(v); setFinDirty(true) }} cols={2} />
            }
          </div>
          {situationFinaleThemes.map(theme => (
            <div key={theme.id}>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: theme.color ?? 'var(--color-text-faint)' }} />
                <Label className="m-0">{theme.label}</Label>
              </div>
              <div className="space-y-2.5">
                {theme.categories.map(cat => (
                  <div key={cat.id}>
                    <div className="text-[11px] font-semibold text-(--color-text-muted) mb-1">{cat.label}</div>
                    <MultiGrid
                      options={cat.mesures}
                      value={finMesureIds}
                      onChange={v => { setFinMesureIds(v); setFinDirty(true) }}
                      cols={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div>
            <Label className="mb-1.5 block">Bilan de clôture</Label>
            <Textarea value={finNotes} onChange={e => { setFinNotes(e.target.value); setFinDirty(true) }} placeholder="Synthèse du parcours, suite…" rows={2} />
          </div>
          {finDirty && (
            <Button size="sm" icon={<Save size={14} />} onClick={handleSaveFinale} disabled={savingFin}>
              {savingFin ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          )}
        </div>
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

      {popoverMesureId && popoverItems.length > 0 && (
        <MesurePopover
          items={popoverItems}
          statuts={statuts}
          personLabel={label}
          onClose={() => setPopoverMesureId(null)}
          onUpdate={handleUpdate}
          onRemove={handleRemove}
          onEngageAnother={() => handleEngage(popoverMesureId)}
        />
      )}
    </>
  )
}

// ── Journal de bord ───────────────────────────────────────────

function JournalBord({ entries, suiviId, themes, onAdd }: {
  entries: JournalEntry[]
  suiviId: string
  themes: ThemeRef[]
  onAdd: (entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'utilisateur'>) => void
}) {
  const [kindFilter, setKindFilter] = useState<'all' | JournalKind>('all')
  const [themeFilters, setThemeFilters] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function toggleTheme(id: string) {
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
            {themes.map(t => {
              const on = themeFilters.has(t.id)
              const color = t.color ?? 'var(--color-text-muted)'
              return (
                <button key={t.id} type="button" onClick={() => toggleTheme(t.id)}
                  className="px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors border"
                  style={on ? {
                    background: color,
                    color: '#fff',
                    borderColor: color,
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
                    <span className="px-1 py-px rounded text-[10px] font-bold bg-(--color-surface-alt) text-(--color-text-muted)">{e.utilisateur ? `${e.utilisateur.prenom} ${e.utilisateur.nom[0] ?? ''}.` : 'Moi'}</span>
                  </div>
                  <p className="text-[12px] text-(--color-text) leading-relaxed whitespace-pre-line">{e.text}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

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
  theme: string | null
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
    id: 'mock-1', date_debut: '2025-02-10T00:00:00.000Z', date_sortie: null,
    types_maraude: [{ id: 'JEUNES_MARAUDE_MIXTE', label: 'Jeunes maraude mixte' }], notes: null,
    personnes: [{
      person_id: 'p1', sexe: 'H', tranche_age_id: 'AGE_25_36', origine: 'HORS_UE',
      notes_accompagnement: null,
      person: { id: 'p1', alias: 'Marco', first_name: null, last_name: null },
      situations: [
        { moment: 'INITIALE', logements: [], ressources: [{ id: 'RSA_SOCLE', label: 'RSA socle' }], situation_familiale_id: 'PERSONNE_SEULE', zones_stationnement: [{ id: 'PERPIGNAN', label: 'Perpignan' }], mesures: [], notes: null },
      ],
    }],
  },
  'mock-2': {
    id: 'mock-2', date_debut: '2025-01-15T00:00:00.000Z', date_sortie: null,
    types_maraude: [{ id: 'FAMILLE_MARAUDE_MIXTE', label: 'Famille maraude mixte' }],
    notes: 'Famille roumaine présente sur le département depuis fin 2022. Couple avec 3 enfants (8, 12 et 15 ans), scolarisés à Pia.',
    personnes: [
      {
        person_id: 'p2', sexe: 'F', tranche_age_id: 'AGE_37_45', origine: 'HORS_UE',
        notes_accompagnement: 'Très impliquée dans le suivi.',
        person: { id: 'p2', alias: null, first_name: 'Fatima', last_name: 'B.' },
        situations: [
          { moment: 'INITIALE', logements: [], ressources: [{ id: 'RSA_SOCLE', label: 'RSA socle' }], situation_familiale_id: 'COUPLE_AVEC_ENFANT', zones_stationnement: [{ id: 'PIA', label: 'Pia' }], mesures: [], notes: 'Caravane vétuste sur terrain privé toléré à Pia.' },
        ],
      },
      {
        person_id: 'p3', sexe: 'H', tranche_age_id: 'AGE_37_45', origine: 'HORS_UE',
        notes_accompagnement: 'En recherche active d\'emploi.',
        person: { id: 'p3', alias: null, first_name: 'Karim', last_name: 'B.' },
        situations: [
          { moment: 'INITIALE', logements: [], ressources: [], situation_familiale_id: null, zones_stationnement: [{ id: 'PIA', label: 'Pia' }], mesures: [], notes: null },
        ],
      },
    ],
  },
  'mock-3': {
    id: 'mock-3', date_debut: '2024-11-03T00:00:00.000Z', date_sortie: '2025-03-20T00:00:00.000Z',
    types_maraude: [{ id: 'EMR', label: 'EMR' }], notes: null,
    personnes: [{
      person_id: 'p4', sexe: 'H', tranche_age_id: 'AGE_46_59', origine: 'NATIONALITE_FRANCAISE',
      notes_accompagnement: null,
      person: { id: 'p4', alias: 'Luc', first_name: null, last_name: null },
      situations: [
        { moment: 'INITIALE', logements: [], ressources: [{ id: 'POLE_EMPLOI', label: 'Pôle Emploi' }], situation_familiale_id: 'PERSONNE_SEULE', zones_stationnement: [{ id: 'PERPIGNAN', label: 'Perpignan' }], mesures: [], notes: null },
        { moment: 'FINALE', logements: [{ id: 'LOGEMENT_PRIVE', label: 'Logement privé' }], ressources: [], situation_familiale_id: null, zones_stationnement: [], mesures: [], notes: null },
      ],
    }],
  },
}

const MOCK_STATUTS: Record<string, StatutRef> = {
  EN_COURS:  { id: 'EN_COURS',  label: 'En cours',  color: '#D97706', sort_order: 0, is_default: false, is_terminal: false },
  ENGAGEE:   { id: 'ENGAGEE',   label: 'Engagée',   color: '#4F46E5', sort_order: 1, is_default: true,  is_terminal: false },
  TERMINEE:  { id: 'TERMINEE',  label: 'Terminée',  color: '#059669', sort_order: 2, is_default: false, is_terminal: true },
  ECHEC:     { id: 'ECHEC',     label: 'Échec',     color: '#DC2626', sort_order: 3, is_default: false, is_terminal: false },
  SUSPENDUE: { id: 'SUSPENDUE', label: 'Suspendue', color: '#6B7280', sort_order: 4, is_default: false, is_terminal: false },
}

function mockMesureRef(themeId: string, themeLabel: string, themeColor: string, categorieLabel: string, mesureLabel: string) {
  return {
    id: `${themeId}-${mesureLabel}`, label: mesureLabel, archived: false,
    categorie: { id: `${themeId}-cat`, label: categorieLabel, archived: false, theme: { id: themeId, label: themeLabel, color: themeColor, archived: false } },
  }
}

const MOCK_ACCOMPAGNEMENTS: Record<string, AccompagnementItem[]> = {
  'mock-2': [
    { id: 'a1', suivi_id: 'mock-2', person_id: 'p2', mesure_id: 'mock-sante-cpam', mesure: mockMesureRef('mock-sante', 'Santé', '#DC2626', 'Accès aux droits', 'CPAM'), statut: MOCK_STATUTS.EN_COURS, note: 'CMU déposée le 12/02. En attente de confirmation.', created_at: '2025-01-20T10:00:00.000Z', updated_at: '2025-02-12T09:30:00.000Z' },
    { id: 'a2', suivi_id: 'mock-2', person_id: 'p2', mesure_id: 'mock-sante-ame', mesure: mockMesureRef('mock-sante', 'Santé', '#DC2626', 'Accès aux droits', 'AME'), statut: MOCK_STATUTS.TERMINEE, note: 'AME obtenue pour les 3 enfants.', created_at: '2025-01-20T10:05:00.000Z', updated_at: '2025-02-28T14:00:00.000Z' },
    { id: 'a3', suivi_id: 'mock-2', person_id: 'p2', mesure_id: 'mock-logement-siao', mesure: mockMesureRef('mock-logement', 'Logement · ASLL', '#7C3AED', 'ASLL — Projet', 'SIAO'), statut: MOCK_STATUTS.EN_COURS, note: 'Demande SIAO déposée le 05/02.', created_at: '2025-02-05T09:00:00.000Z', updated_at: '2025-02-10T10:00:00.000Z' },
    { id: 'a4', suivi_id: 'mock-2', person_id: 'p3', mesure_id: 'mock-insertion-mlj', mesure: mockMesureRef('mock-insertion', 'Insertion', '#4F46E5', 'Orientation', 'MLJ'), statut: MOCK_STATUTS.EN_COURS, note: 'Accompagnement vers formation soudure.', created_at: '2025-01-22T14:00:00.000Z', updated_at: '2025-03-01T09:00:00.000Z' },
    { id: 'a5', suivi_id: 'mock-2', person_id: 'p3', mesure_id: 'mock-mediation-prefecture', mesure: mockMesureRef('mock-mediation', 'Médiation', '#D97706', 'Tiers concerné', 'Préfecture'), statut: MOCK_STATUTS.EN_COURS, note: 'Dossier déposé le 15/02. Audition prévue avril.', created_at: '2025-02-15T11:00:00.000Z', updated_at: '2025-02-15T11:00:00.000Z' },
  ],
}

const MOCK_JOURNAL: Record<string, JournalEntry[]> = {
  'mock-2': [
    { id: 'j1', suivi_id: 'mock-2', kind: 'CREATION', text: 'Ouverture du dossier · Famille B. · Maraude mixte Pia', icon: 'FileText', theme_color: null, theme: null, person_label: null, utilisateur: { prenom: 'Sophie', nom: 'Martin' }, created_at: '2025-01-15T09:00:00.000Z' },
    { id: 'j2', suivi_id: 'mock-2', kind: 'MESURE', text: 'Fatima B. · Mesure engagée · Santé › Accès aux droits · CPAM', icon: 'FileText', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', utilisateur: { prenom: 'Sophie', nom: 'Martin' }, created_at: '2025-01-20T10:00:00.000Z' },
    { id: 'j3', suivi_id: 'mock-2', kind: 'STATUS', text: 'Fatima B. · Statut → Terminée · Santé › AME\nAME obtenue pour les 3 enfants.', icon: 'Check', theme_color: '#DC2626', theme: 'SANTE', person_label: 'Fatima B.', utilisateur: { prenom: 'Sophie', nom: 'Martin' }, created_at: '2025-02-28T14:00:00.000Z' },
    { id: 'j4', suivi_id: 'mock-2', kind: 'STATUS', text: 'Karim B. · Statut → En cours · Insertion › MLJ\nAccompagnement vers formation soudure.', icon: 'Check', theme_color: '#4F46E5', theme: 'INSERTION', person_label: 'Karim B.', utilisateur: { prenom: 'Sophie', nom: 'Martin' }, created_at: '2025-03-01T09:00:00.000Z' },
  ],
}

// ── Page ──────────────────────────────────────────────────────

export default function SuiviDetailPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const preselectedPersonId = searchParams.get('person_id')

  const [suivi, setSuivi] = useState<SuiviComplet | null>(null)
  const [loading, setLoading] = useState(true)
  const [clotureOpen, setClotureOpen] = useState(false)
  const [clotureSaving, setClotureSaving] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)

  // Mesures du suivi (type de maraude)
  const [suiviMesures, setSuiviMesures] = useState<string[]>([])
  const [savingMesures, setSavingMesures] = useState(false)

  // Onglet personne actif
  const [activePersonIdx, setActivePersonIdx] = useState(0)

  // Accompagnements
  const [accompagnements, setAccompagnements] = useState<AccompagnementItem[]>([])

  // Journal
  const [journal, setJournal] = useState<JournalEntry[]>([])

  const isMock = id?.startsWith('mock-') ?? false

  // Référentiels
  const logements = useReferentiel<ReferentielItem>(isMock ? null : '/api/referentiels/logements')
  const ressources = useReferentiel<ReferentielItem>(isMock ? null : '/api/referentiels/ressources')
  const trancheAges = useReferentiel<ReferentielItem>(isMock ? null : '/api/referentiels/tranches-age')
  const situationsFamiliales = useReferentiel<ReferentielItem>(isMock ? null : '/api/referentiels/situations-familiales')
  const typesMaraude = useReferentiel<ReferentielItem>(isMock ? null : '/api/referentiels/types-maraude')
  const themes = useReferentiel<ThemeRef>(isMock ? null : '/api/referentiels/mesures')
  const fetchedStatuts = useReferentiel<StatutRef>(isMock ? null : '/api/referentiels/mesure-statuts')
  const statuts = isMock ? Object.values(MOCK_STATUTS) : fetchedStatuts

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
        setSuiviMesures((data.types_maraude ?? []).map(t => t.id))
        if (preselectedPersonId) {
          const idx = data.personnes.findIndex(p => p.person_id === preselectedPersonId)
          if (idx !== -1) setActivePersonIdx(idx)
        }
        await fetchAccompagnements(data)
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

  const handleSaveMesures = async () => {
    if (isMock) return
    setSavingMesures(true)
    try {
      await fetch(`/api/suivis/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type_maraude_ids: suiviMesures }),
      })
    } finally { setSavingMesures(false) }
  }

  const handleJournalAdd = useCallback((entry: Omit<JournalEntry, 'id' | 'suivi_id' | 'created_at' | 'utilisateur'>) => {
    const newEntry: JournalEntry = {
      id: 'local-' + Math.random(),
      suivi_id: id,
      utilisateur: null,
      created_at: new Date().toISOString(),
      ...entry,
    }
    setJournal(prev => [...prev, newEntry])
  }, [id])

  const contexteSummary = useMemo(() => {
    const parts = suiviMesures.map(m => typesMaraude.find(t => t.id === m)?.label).filter(Boolean)
    return parts.length > 0 ? parts.join(' · ') : 'Non renseigné'
  }, [suiviMesures, typesMaraude])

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
        <div className="lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-6 px-0 pb-24 lg:pb-8 space-y-8">

          {/* Contexte du suivi — type de maraude */}
          <section>
            <SectionCollapsible title="Contexte du suivi" summary={contexteSummary} defaultOpen={false}>
              <div>
                <Label className="mb-2 block">Type de maraude</Label>
                {typesMaraude.length === 0
                  ? <p className="text-[12px] text-(--color-text-muted)">Chargement…</p>
                  : <MultiGrid options={typesMaraude} value={suiviMesures} onChange={setSuiviMesures} cols={2} />
                }
              </div>
              <Button size="md" icon={<Save size={16} />} onClick={handleSaveMesures} disabled={savingMesures || isMock}>
                {savingMesures ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
            </SectionCollapsible>
          </section>

          {/* Personnes — onglets */}
          <section>
            <SectionHeader>Personnes · {suivi.personnes.length}</SectionHeader>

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
                isMock={isMock}
                logements={logements}
                ressources={ressources}
                trancheAges={trancheAges}
                situationsFamiliales={situationsFamiliales}
                themes={themes}
                statuts={statuts}
                accompagnements={accompagnements}
                onAccompagnementAdd={item => setAccompagnements(prev => [...prev, item])}
                onAccompagnementUpdate={(itemId, data) => setAccompagnements(prev => prev.map(a => a.id === itemId ? { ...a, ...data } : a))}
                onAccompagnementRemove={itemId => setAccompagnements(prev => prev.filter(a => a.id !== itemId))}
                onJournalAdd={handleJournalAdd}
              />
            )}
          </section>

          {/* Notes globales du suivi */}
          {suivi.notes && (
            <section>
              <SectionHeader>Notes du suivi</SectionHeader>
              <div className="px-4 py-3 rounded-2xl border border-(--color-border) bg-(--color-surface)">
                <p className="text-[13px] text-(--color-text) leading-relaxed whitespace-pre-line">{suivi.notes}</p>
              </div>
            </section>
          )}
        </div>

        {/* Colonne droite — Journal (desktop uniquement) */}
        <div className="hidden lg:flex flex-col border-l border-(--color-border) bg-(--color-surface) lg:h-full lg:min-h-0">
          <JournalBord entries={journal} suiviId={suivi.id} themes={themes} onAdd={handleJournalAdd} />
        </div>
      </div>

      {/* FAB Journal — mobile uniquement */}
      <button
        type="button"
        onClick={() => setJournalOpen(true)}
        className="lg:hidden fixed bottom-6 right-4 z-30 w-14 h-14 rounded-full shadow-lg flex items-center justify-center"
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
              <JournalBord entries={journal} suiviId={suivi.id} themes={themes} onAdd={handleJournalAdd} />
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
