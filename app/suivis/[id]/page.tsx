'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ChevronLeft, ChevronDown, Save, X, Calendar } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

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
const MESURE_ENFANT_LABELS: Record<string, string> = {
  PLACEMENT_EN_COURS: 'Placement en cours',
  EDUCATIVE_EN_COURS: 'Éducative en cours',
  PLACEMENT_A_PREVOIR: 'Placement à prévoir',
  EDUCATIVE_A_PREVOIR: 'Éducative à prévoir',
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
const ACCES_DROITS_LABELS: Record<string, string> = {
  CPAM: 'CPAM', RSI: 'RSI', MSA: 'MSA', CMUB: 'CMUB', ACS: 'ACS', AME: 'AME',
}
const ACCES_SOINS_LABELS: Record<string, string> = {
  VACCINATION: 'Vaccination', ADDICTION: 'Addiction',
  SECOURS_EXCEPTIONNELS: 'Secours exceptionnels', BIEN_ETRE: 'Bien-être',
}
const PREVENTION_SANTE_LABELS: Record<string, string> = {
  CLAT: 'CLAT', MDPH: 'MDPH', SESSAD: 'SESSAD', PA_PH: 'PA/PH', PMI: 'PMI',
  HYGIENE_SALUBRITE_SECURITE: 'Hygiène / Salubrité / Sécurité',
  ARS: 'ARS', GESTION_PHARMACIE: 'Gestion pharmacie',
}
const ASLL_PROJET_LABELS: Record<string, string> = {
  MEDIATION: 'Médiation', HABITAT_ADAPTE_PDALPD: 'Habitat adapté PDALPD',
  BAILLEURS_PUBLICS: 'Bailleurs publics', BAILLEURS_PRIVES: 'Bailleurs privés',
  RESIDENCE_PREFECTORALE: 'Résidence préfectorale', DALO: 'DALO', DAHO: 'DAHO', SIAO: 'SIAO', PSA: 'PSA',
}
const ASLL_ACCES_LABELS: Record<string, string> = {
  MEDIATION: 'Médiation', CLAFI: 'CLAFI', CHANTIER_ECOLE: 'Chantier école',
  AIDE_SOCIALE: 'Aide sociale', PIE: 'PIE', ASSURANCE: 'Assurance',
  ADL_BAIL: 'ADL/Bail', ERDF_EAU: 'ERDF/Eau',
}
const ASLL_MAINTIEN_LABELS: Record<string, string> = {
  MEDIATION: 'Médiation', APUREMENT_LOYER: 'Apurement loyer',
  APUREMENT_ENERGIES: 'Apurement énergies', APPROPRIATION_LOGEMENT: 'Appropriation logement',
  APPROPRIATION_QUARTIER: 'Appropriation quartier',
}
const MEDIATION_TIERS_LABELS: Record<string, string> = {
  CA: 'CA', CG: 'CG', CPAM_RSI_RSA: 'CPAM / RSI / RSA', MDPH: 'MDPH',
  CAISSE_RETRAITE: 'Caisse retraite', POLE_EMPLOI: 'Pôle Emploi',
  BANQUE: 'Banque', ASSURANCE: 'Assurance', CENTRE_IMPOTS: 'Centre impôts',
  AIDE_JURIDICTIONNELLE: 'Aide juridictionnelle', NATURALISATION: 'Naturalisation',
  PREFECTURE: 'Préfecture', AUTORITE_GESTIONNAIRE: 'Autorité gestionnaire', COMMUNE: 'Commune',
}
const MEDIATION_FINALITE_LABELS: Record<string, string> = {
  REGULARISATION_DROITS: 'Régularisation droits',
  ACCES_DROITS: 'Accès droits',
  RAPPELS_DEVOIRS: 'Rappels devoirs',
}
const BUDGET_LABELS: Record<string, string> = {
  NORMALISATION_BANCAIRE: 'Normalisation bancaire', EPARGNE: 'Épargne',
  SUCCESSION: 'Succession', APPROPRIATION_DOCUMENTS_ADMINISTRATIFS: 'Appropriation docs admin',
  AIDE_CREDIT: 'Aide crédit', RECOURS_OMP_PV: 'Recours OMP/PV',
  RESORPTION_DETTES: 'Résorption dettes', AIDES_FINANCIERES: 'Aides financières',
}
const INSERTION_ORIENTATION_LABELS: Record<string, string> = {
  CG_CER: 'CG / CER', MLJ: 'MLJ', POLE_EMPLOI: 'Pôle Emploi',
  CHAMBRE_COMMERCE_AGRI: 'Chambre commerce / Agri', MDE: 'MDE',
}
const INSERTION_AIDE_LABELS: Record<string, string> = {
  AIDE_CV_LETTRE_MOTIVATION: 'Aide CV / Lettre motivation',
  AIDES_DECLARATIONS: 'Aides déclarations',
}
const LOGEMENT_FINAL_LABELS: Record<string, string> = {
  LOGEMENT_PRIVE: 'Logement privé', LOGEMENT_PUBLIC: 'Logement public',
  IML: 'IML', MAISON_RETRAITE: 'Maison retraite', ACT: 'ACT',
  HEBERGEMENT_TIERS: 'Hébergement tiers', MAISON_RELAIS: 'Maison relais',
  LHSS: 'LHSS', RUE: 'Rue', CHRS: 'CHRS', CARAVANE: 'Caravane',
  SQUAT: 'Squat', BIDONVILLE: 'Bidonville',
}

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
    person: { id: string; alias: string | null; first_name: string | null; last_name: string | null }
  }>
  situation_initiale: {
    mesures: string[]
    situation_familiale: string | null
    mesures_enfants: string[]
    types_habitat: string[]
    zones_stationnement: string[]
    notes: string | null
  } | null
  situation_finale: {
    ressources: string[]
    sante_acces_droits: string[]
    sante_acces_soins: string[]
    sante_prevention: string[]
    mesure_enfance_placement: boolean
    mesure_enfance_educative: boolean
    logement_asll_projet: string[]
    logement_asll_acces: string[]
    logement_asll_maintien: string[]
    mediation_tiers: string[]
    mediation_finalite: string[]
    budget_mesures: string[]
    insertion_orientation: string[]
    insertion_aides: string[]
    situation_finale_logement: string | null
    notes: string | null
  } | null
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

// ── Composants de base ────────────────────────────────────────

function Chip({
  label, active, onClick,
}: { label: string; active: boolean; onClick: () => void }) {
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

function MultiGrid({
  options, value, onChange, cols = 2,
}: { options: Record<string, string>; value: string[]; onChange: (v: string[]) => void; cols?: number }) {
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

function RadioGrid({
  options, value, onChange, cols = 2,
}: { options: Record<string, string>; value: string | null; onChange: (v: string | null) => void; cols?: number }) {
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

// ── Volet accordéon ───────────────────────────────────────────

function Volet({
  title, count, defaultOpen = false, children,
}: {
  title: string
  count: number
  defaultOpen?: boolean
  children: React.ReactNode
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
            <span
              className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold"
              style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
            >
              {count}
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className="text-(--color-text-muted) transition-transform shrink-0"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-3 border-t border-(--color-border) space-y-3">
          {children}
        </div>
      )}
    </div>
  )
}

function SousVolet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold text-(--color-text-muted) uppercase tracking-wider">{title}</p>
      {children}
    </div>
  )
}

// ── Section header ─────────────────────────────────────────────

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold text-(--color-text-faint) uppercase tracking-widest px-1 mb-2">
      {children}
    </p>
  )
}

// ── Carte personne éditable ───────────────────────────────────

function PersonneCard({ p, suiviId }: {
  p: SuiviComplet['personnes'][0]
  suiviId: string
}) {
  const [open, setOpen] = useState(false)
  const [sexe, setSexe] = useState<string | null>(p.sexe)
  const [tranche, setTranche] = useState<string | null>(p.tranche_age)
  const [origine, setOrigine] = useState<string | null>(p.origine)
  const [ressources, setRessources] = useState<string[]>(p.ressources)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch(`/api/suivis/${suiviId}/personnes/${p.person_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sexe, tranche_age: tranche, origine, ressources }),
      })
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const label = personLabel(p.person)
  const metaChips = [
    sexe ? (sexe === 'H' ? 'Homme' : 'Femme') : null,
    tranche ? TRANCHE_AGE_LABELS[tranche] : null,
    origine ? ORIGINE_LABELS[origine] : null,
  ].filter(Boolean) as string[]

  return (
    <Card padding="none">
      {/* Header — toujours visible */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left"
      >
        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[12px] shrink-0 bg-(--color-primary-soft) text-(--color-primary)">
          {initials(label)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-(--color-text) leading-tight">{label}</p>
          {metaChips.length > 0 && (
            <p className="text-[11px] text-(--color-text-muted) mt-0.5 truncate">{metaChips.join(' · ')}</p>
          )}
        </div>
        <ChevronDown
          size={16}
          className="shrink-0 text-(--color-text-faint) transition-transform"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {/* Ressources — visibles même replié */}
      {ressources.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {ressources.map(r => (
            <span
              key={r}
              className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
              style={{ background: 'var(--color-surface-alt)', color: 'var(--color-text-muted)' }}
            >
              {RESSOURCE_LABELS[r] ?? r}
            </span>
          ))}
        </div>
      )}

      {/* Formulaire — visible seulement si ouvert */}
      {open && (
        <div className="border-t border-(--color-border) px-4 pt-4 pb-4 space-y-4">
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
          <Button size="sm" icon={<Save size={14} />} onClick={handleSave} disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </div>
      )}
    </Card>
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

// ── Mock data ─────────────────────────────────────────────────

const MOCK_SUIVIS: Record<string, SuiviComplet> = {
  'mock-1': {
    id: 'mock-1', date_debut: '2025-02-10T00:00:00.000Z', date_sortie: null, notes: null,
    personnes: [{ person_id: 'p1', sexe: 'H', tranche_age: 'AGE_25_36', origine: 'HORS_UE', ressources: ['RSA_SOCLE'], person: { id: 'p1', alias: 'Marco', first_name: null, last_name: null } }],
    situation_initiale: { mesures: ['JEUNES_MARAUDE_MIXTE'], situation_familiale: 'PERSONNE_SEULE', mesures_enfants: [], types_habitat: ['RUE'], zones_stationnement: ['PERPIGNAN'], notes: null },
    situation_finale: null,
  },
  'mock-2': {
    id: 'mock-2', date_debut: '2025-01-15T00:00:00.000Z', date_sortie: null, notes: 'Famille suivie depuis le centre.',
    personnes: [
      { person_id: 'p2', sexe: 'F', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: ['RSA_SOCLE'], person: { id: 'p2', alias: null, first_name: 'Fatima', last_name: 'B.' } },
      { person_id: 'p3', sexe: 'H', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: [], person: { id: 'p3', alias: null, first_name: 'Karim', last_name: 'B.' } },
    ],
    situation_initiale: { mesures: ['FAMILLE_MARAUDE_MIXTE'], situation_familiale: 'COUPLE_AVEC_ENFANT', mesures_enfants: [], types_habitat: ['CARAVANE'], zones_stationnement: ['PIA'], notes: null },
    situation_finale: null,
  },
  'mock-3': {
    id: 'mock-3', date_debut: '2024-11-03T00:00:00.000Z', date_sortie: '2025-03-20T00:00:00.000Z', notes: null,
    personnes: [{ person_id: 'p4', sexe: 'H', tranche_age: 'AGE_46_59', origine: 'NATIONALITE_FRANCAISE', ressources: ['POLE_EMPLOI'], person: { id: 'p4', alias: 'Luc', first_name: null, last_name: null } }],
    situation_initiale: { mesures: ['EMR'], situation_familiale: 'PERSONNE_SEULE', mesures_enfants: [], types_habitat: ['SQUAT'], zones_stationnement: ['PERPIGNAN'], notes: null },
    situation_finale: { ressources: ['POLE_EMPLOI'], sante_acces_droits: ['CPAM'], sante_acces_soins: [], sante_prevention: [], mesure_enfance_placement: false, mesure_enfance_educative: false, logement_asll_projet: [], logement_asll_acces: [], logement_asll_maintien: [], mediation_tiers: [], mediation_finalite: [], budget_mesures: [], insertion_orientation: ['POLE_EMPLOI'], insertion_aides: [], situation_finale_logement: 'LOGEMENT_PRIVE', notes: null },
  },
  'mock-4': {
    id: 'mock-4', date_debut: '2025-04-01T00:00:00.000Z', date_sortie: null, notes: null,
    personnes: [
      { person_id: 'p5', sexe: 'F', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: [], person: { id: 'p5', alias: null, first_name: 'Amina', last_name: 'S.' } },
      { person_id: 'p6', sexe: 'H', tranche_age: 'AGE_37_45', origine: 'HORS_UE', ressources: [], person: { id: 'p6', alias: null, first_name: 'Youssef', last_name: 'S.' } },
      { person_id: 'p7', sexe: 'F', tranche_age: 'AGE_16_24', origine: 'HORS_UE', ressources: [], person: { id: 'p7', alias: null, first_name: 'Nora', last_name: 'S.' } },
    ],
    situation_initiale: null,
    situation_finale: null,
  },
}

// ── Page ──────────────────────────────────────────────────────

export default function SuiviDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [suivi, setSuivi] = useState<SuiviComplet | null>(null)
  const [loading, setLoading] = useState(true)
  const [clotureOpen, setClotureOpen] = useState(false)
  const [clotureSaving, setClotureSaving] = useState(false)

  // Situation initiale
  const [initMesures, setInitMesures] = useState<string[]>([])
  const [initSituFam, setInitSituFam] = useState<string | null>(null)
  const [initMesuresEnfants, setInitMesuresEnfants] = useState<string[]>([])
  const [initHabitat, setInitHabitat] = useState<string[]>([])
  const [initZones, setInitZones] = useState<string[]>([])
  const [initNotes, setInitNotes] = useState('')
  const [savingInit, setSavingInit] = useState(false)

  // Situation finale
  const [finRessources, setFinRessources] = useState<string[]>([])
  const [finAccesDroits, setFinAccesDroits] = useState<string[]>([])
  const [finAccesSoins, setFinAccesSoins] = useState<string[]>([])
  const [finPrevention, setFinPrevention] = useState<string[]>([])
  const [finEnfancePlacement, setFinEnfancePlacement] = useState(false)
  const [finEnfanceEducative, setFinEnfanceEducative] = useState(false)
  const [finAsllProjet, setFinAsllProjet] = useState<string[]>([])
  const [finAsllAcces, setFinAsllAcces] = useState<string[]>([])
  const [finAsllMaintien, setFinAsllMaintien] = useState<string[]>([])
  const [finMediationTiers, setFinMediationTiers] = useState<string[]>([])
  const [finMediationFinalite, setFinMediationFinalite] = useState<string[]>([])
  const [finBudget, setFinBudget] = useState<string[]>([])
  const [finInsertionOrientation, setFinInsertionOrientation] = useState<string[]>([])
  const [finInsertionAides, setFinInsertionAides] = useState<string[]>([])
  const [finLogement, setFinLogement] = useState<string | null>(null)
  const [finNotes, setFinNotes] = useState('')
  const [savingFin, setSavingFin] = useState(false)

  useEffect(() => {
    fetch(`/api/suivis/${id}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .catch(() => MOCK_SUIVIS[id] ?? null)
      .then((data: SuiviComplet | null) => {
        if (!data?.personnes) { setLoading(false); return }
        setSuivi(data)
        const si = data.situation_initiale
        if (si) {
          setInitMesures(si.mesures); setInitSituFam(si.situation_familiale)
          setInitMesuresEnfants(si.mesures_enfants); setInitHabitat(si.types_habitat)
          setInitZones(si.zones_stationnement); setInitNotes(si.notes ?? '')
        }
        const sf = data.situation_finale
        if (sf) {
          setFinRessources(sf.ressources); setFinAccesDroits(sf.sante_acces_droits)
          setFinAccesSoins(sf.sante_acces_soins); setFinPrevention(sf.sante_prevention)
          setFinEnfancePlacement(sf.mesure_enfance_placement); setFinEnfanceEducative(sf.mesure_enfance_educative)
          setFinAsllProjet(sf.logement_asll_projet); setFinAsllAcces(sf.logement_asll_acces)
          setFinAsllMaintien(sf.logement_asll_maintien); setFinMediationTiers(sf.mediation_tiers)
          setFinMediationFinalite(sf.mediation_finalite); setFinBudget(sf.budget_mesures)
          setFinInsertionOrientation(sf.insertion_orientation); setFinInsertionAides(sf.insertion_aides)
          setFinLogement(sf.situation_finale_logement); setFinNotes(sf.notes ?? '')
        }
      })
      .finally(() => setLoading(false))
  }, [id])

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
          mesures_enfants: initMesuresEnfants, types_habitat: initHabitat,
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
          ressources: finRessources, sante_acces_droits: finAccesDroits,
          sante_acces_soins: finAccesSoins, sante_prevention: finPrevention,
          mesure_enfance_placement: finEnfancePlacement, mesure_enfance_educative: finEnfanceEducative,
          logement_asll_projet: finAsllProjet, logement_asll_acces: finAsllAcces,
          logement_asll_maintien: finAsllMaintien, mediation_tiers: finMediationTiers,
          mediation_finalite: finMediationFinalite, budget_mesures: finBudget,
          insertion_orientation: finInsertionOrientation, insertion_aides: finInsertionAides,
          situation_finale_logement: finLogement, notes: finNotes || null,
        }),
      })
    } finally { setSavingFin(false) }
  }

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

  // Comptes pour les badges des volets de situation finale
  const santéCount = finAccesDroits.length + finAccesSoins.length + finPrevention.length
  const enfanceCount = (finEnfancePlacement ? 1 : 0) + (finEnfanceEducative ? 1 : 0)
  const logementCount = finAsllProjet.length + finAsllAcces.length + finAsllMaintien.length + (finLogement ? 1 : 0)
  const mediationCount = finMediationTiers.length + finMediationFinalite.length
  const insertionCount = finInsertionOrientation.length + finInsertionAides.length

  return (
    <>
      {/* ── Header sticky ───────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-(--color-surface) border-b border-(--color-border) -mx-4 px-4 py-3 mb-6">
        <div className="flex items-center gap-3">
          <Link href="/suivis" className="w-9 h-9 rounded-xl bg-(--color-surface-alt) flex items-center justify-center text-(--color-text) hover:bg-(--color-border) transition-colors shrink-0">
            <ChevronLeft size={20} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-bold text-(--color-text) truncate">{titre}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                style={actif
                  ? { background: 'var(--color-success-soft)', color: 'var(--color-success)' }
                  : { background: 'var(--color-surface-alt)', color: 'var(--color-text-muted)' }}
              >
                {actif ? 'Actif' : 'Clos'}
              </span>
              <span className="text-[12px] text-(--color-text-faint)">Depuis le {formatDate(suivi.date_debut)}</span>
              {!actif && suivi.date_sortie && (
                <span className="text-[12px] text-(--color-text-faint)">→ {formatDate(suivi.date_sortie)}</span>
              )}
            </div>
          </div>
          {actif && (
            <Button variant="secondary" size="sm" icon={<Calendar size={14} />} onClick={() => setClotureOpen(true)}>
              Clore
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-8 px-4 pb-12">

        {/* ── Type de maraude ─────────────────────────────────── */}
        <section>
          <SectionHeader>Type de maraude</SectionHeader>
          <Card padding="md">
            <MultiGrid options={MESURE_LABELS} value={initMesures} onChange={setInitMesures} cols={2} />
          </Card>
        </section>

        {/* ── Personnes ───────────────────────────────────────── */}
        <section>
          <SectionHeader>Personnes · {suivi.personnes.length}</SectionHeader>
          <div className="space-y-3">
            {suivi.personnes.map(p => (
              <PersonneCard key={p.person_id} p={p} suiviId={suivi.id} />
            ))}
            {suivi.personnes.length === 0 && (
              <p className="text-sm text-(--color-text-muted) text-center py-6">Aucune personne liée.</p>
            )}
          </div>
        </section>

        {/* ── Situation initiale ───────────────────────────────── */}
        <section>
          <SectionHeader>Situation initiale</SectionHeader>
          <div className="space-y-2">

            <Volet title="Composition familiale" count={(initSituFam ? 1 : 0) + initMesuresEnfants.length}>
              <SousVolet title="Situation familiale">
                <RadioGrid options={SITUATION_FAMILIALE_LABELS} value={initSituFam} onChange={setInitSituFam} cols={2} />
              </SousVolet>
              <SousVolet title="Mesures enfance">
                <MultiGrid options={MESURE_ENFANT_LABELS} value={initMesuresEnfants} onChange={setInitMesuresEnfants} cols={2} />
              </SousVolet>
            </Volet>

            <Volet title="Habitat initial" count={initHabitat.length}>
              <MultiGrid options={HABITAT_LABELS} value={initHabitat} onChange={setInitHabitat} cols={2} />
            </Volet>

            <Volet title="Zones de stationnement" count={initZones.length}>
              <MultiGrid options={ZONE_LABELS} value={initZones} onChange={setInitZones} cols={2} />
            </Volet>

            <div className="px-1 pt-2 space-y-2">
              <Label className="block">Note libre</Label>
              <Textarea value={initNotes} onChange={e => setInitNotes(e.target.value)} placeholder="Observations, contexte…" rows={3} />
            </div>

          </div>
          <div className="mt-3 px-1">
            <Button size="md" icon={<Save size={16} />} onClick={handleSaveInitiale} disabled={savingInit}>
              {savingInit ? 'Enregistrement…' : 'Enregistrer la situation initiale'}
            </Button>
          </div>
        </section>

        {/* ── Situation finale ─────────────────────────────────── */}
        <section>
          <SectionHeader>Situation finale</SectionHeader>
          <div className="space-y-2">

            <Volet title="Ressources" count={finRessources.length}>
              <MultiGrid options={RESSOURCE_LABELS} value={finRessources} onChange={setFinRessources} cols={2} />
            </Volet>

            <Volet title="Santé" count={santéCount}>
              <SousVolet title="Accès aux droits">
                <MultiGrid options={ACCES_DROITS_LABELS} value={finAccesDroits} onChange={setFinAccesDroits} cols={3} />
              </SousVolet>
              <SousVolet title="Accès aux soins">
                <MultiGrid options={ACCES_SOINS_LABELS} value={finAccesSoins} onChange={setFinAccesSoins} cols={2} />
              </SousVolet>
              <SousVolet title="Prévention">
                <MultiGrid options={PREVENTION_SANTE_LABELS} value={finPrevention} onChange={setFinPrevention} cols={2} />
              </SousVolet>
            </Volet>

            <Volet title="Mesure enfance" count={enfanceCount}>
              <div className="flex gap-2">
                <Chip label="Placement" active={finEnfancePlacement} onClick={() => setFinEnfancePlacement(v => !v)} />
                <Chip label="Éducative" active={finEnfanceEducative} onClick={() => setFinEnfanceEducative(v => !v)} />
              </div>
            </Volet>

            <Volet title="Logement · ASLL" count={logementCount}>
              <SousVolet title="Projet">
                <MultiGrid options={ASLL_PROJET_LABELS} value={finAsllProjet} onChange={setFinAsllProjet} cols={2} />
              </SousVolet>
              <SousVolet title="Accès">
                <MultiGrid options={ASLL_ACCES_LABELS} value={finAsllAcces} onChange={setFinAsllAcces} cols={2} />
              </SousVolet>
              <SousVolet title="Maintien">
                <MultiGrid options={ASLL_MAINTIEN_LABELS} value={finAsllMaintien} onChange={setFinAsllMaintien} cols={2} />
              </SousVolet>
              <SousVolet title="Logement final">
                <RadioGrid options={LOGEMENT_FINAL_LABELS} value={finLogement} onChange={setFinLogement} cols={2} />
              </SousVolet>
            </Volet>

            <Volet title="Médiation" count={mediationCount}>
              <SousVolet title="Tiers">
                <MultiGrid options={MEDIATION_TIERS_LABELS} value={finMediationTiers} onChange={setFinMediationTiers} cols={2} />
              </SousVolet>
              <SousVolet title="Finalité">
                <MultiGrid options={MEDIATION_FINALITE_LABELS} value={finMediationFinalite} onChange={setFinMediationFinalite} cols={2} />
              </SousVolet>
            </Volet>

            <Volet title="Budget" count={finBudget.length}>
              <MultiGrid options={BUDGET_LABELS} value={finBudget} onChange={setFinBudget} cols={2} />
            </Volet>

            <Volet title="Insertion" count={insertionCount}>
              <SousVolet title="Orientation">
                <MultiGrid options={INSERTION_ORIENTATION_LABELS} value={finInsertionOrientation} onChange={setFinInsertionOrientation} cols={2} />
              </SousVolet>
              <SousVolet title="Aides">
                <MultiGrid options={INSERTION_AIDE_LABELS} value={finInsertionAides} onChange={setFinInsertionAides} cols={2} />
              </SousVolet>
            </Volet>

            <div className="px-1 pt-2 space-y-2">
              <Label className="block">Note libre</Label>
              <Textarea value={finNotes} onChange={e => setFinNotes(e.target.value)} placeholder="Bilan, observations finales…" rows={3} />
            </div>

          </div>
          <div className="mt-3 px-1">
            <Button size="md" icon={<Save size={16} />} onClick={handleSaveFinale} disabled={savingFin}>
              {savingFin ? 'Enregistrement…' : 'Enregistrer la situation finale'}
            </Button>
          </div>
        </section>

      </div>

      {clotureOpen && (
        <ClotureModal onConfirm={handleCloture} onClose={() => setClotureOpen(false)} saving={clotureSaving} />
      )}
    </>
  )
}
