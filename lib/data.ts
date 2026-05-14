import type { Personne, Prestation, HistoriqueEntry, Venue, StatsHebdo } from './types'

export const ZONES = [
  'Perpignan Centre', 'Perpignan Est', 'Perpignan Nord',
  'Saint-Estève', 'Millas', 'Le Soler', 'Canet-en-Roussillon',
]

export const PRESTATIONS: Prestation[] = [
  { id: 'cafe', label: 'Café', icon: 'Coffee' },
  { id: 'couverture', label: 'Couverture', icon: 'BedDouble' },
  { id: 'kit-hyg', label: 'Kit hygiène', icon: 'Sparkles' },
  { id: 'douche', label: 'Douche', icon: 'Droplets' },
  { id: 'repas', label: 'Repas chaud', icon: 'Utensils' },
  { id: 'vetements', label: 'Vêtements', icon: 'Shirt' },
  { id: 'medical', label: 'Soin médical', icon: 'Pill' },
  { id: 'ecoute', label: 'Écoute', icon: 'Heart' },
  { id: 'orient-115', label: 'Orientation 115', icon: 'Phone' },
  { id: 'orient-csapa', label: 'Orientation CSAPA', icon: 'Compass' },
  { id: 'admin', label: 'Aide admin', icon: 'FileText' },
  { id: 'hebergement', label: 'Hébergement', icon: 'Home' },
]

export const OBJETS_ACCUEIL: Prestation[] = [
  { id: 'admin', label: 'Administratif', icon: 'FileText' },
  { id: 'douche', label: 'Douche', icon: 'Droplets' },
  { id: 'courrier', label: 'Courrier', icon: 'Mail' },
  { id: 'vestiaire', label: 'Vestiaire', icon: 'Shirt' },
  { id: 'repas', label: 'Repas', icon: 'Utensils' },
  { id: 'ecoute', label: 'Écoute', icon: 'Heart' },
  { id: 'medical', label: 'Soin médical', icon: 'Pill' },
  { id: 'orient', label: 'Orientation', icon: 'Compass' },
  { id: 'premier', label: 'Premier accueil', icon: 'UserPlus' },
]

export const TRANCHES_AGE = ['0-6', '7-15', '16-24', '25-39', '40-59', '60+'] as const

export const PERSONNES: Personne[] = [
  {
    id: 'p1', alias: 'Marc D.', age: '40-59', sexe: 'H',
    desc: 'Barbe grise, manteau bleu marine, accent du Sud-Ouest',
    logement: 'Rue depuis 8 mois', situation: 'Séparé, 2 enfants',
    ressources: 'RSA en cours', langue: 'FR', tags: ['Suivi 115', 'Diabétique'], lastSeen: 'il y a 2 jours',
  },
  {
    id: 'p2', alias: 'Aïcha', age: '25-39', sexe: 'F',
    desc: 'Cheveux longs noirs, voile bordeaux, parle peu français',
    logement: 'Squat collectif', situation: 'Famille (2 enfants)',
    ressources: 'Sans', langue: 'AR/FR', tags: ['Famille', 'Demandeuse asile'], lastSeen: 'il y a 5 jours',
  },
  {
    id: 'p3', alias: 'Tonio', age: '60+', sexe: 'H',
    desc: 'Petit, casquette grise, chien Médor',
    logement: 'Rue (régulier place Cassanyes)', situation: 'Veuf',
    ressources: 'AAH', langue: 'FR', tags: ['Animal', 'Habitué'], lastSeen: 'hier',
  },
  {
    id: 'p4', alias: 'Inconnu·e #41', age: '16-24', sexe: '?',
    desc: "Sweat noir capuche, n'a pas voulu parler",
    logement: 'Inconnu', situation: 'Inconnue',
    ressources: 'Inconnue', langue: '?', tags: ['Première rencontre'], lastSeen: "aujourd'hui",
  },
  {
    id: 'p5', alias: 'Karim B.', age: '25-39', sexe: 'H',
    desc: 'Grand, blouson en cuir',
    logement: "Hébergement d'urgence", situation: 'Célibataire',
    ressources: 'CMU', langue: 'FR/AR', tags: ['Régulier'], lastSeen: 'il y a 1 jour',
  },
]

export const HISTORIQUE: Record<string, HistoriqueEntry[]> = {
  p1: [
    { date: '02 mai', type: 'maraude', zone: 'Perpignan Est', presta: ['Café', 'Couverture'], notes: 'Tousse beaucoup. Refuse 115.' },
    { date: '28 avr.', type: 'centre', presta: ['Douche', 'Aide admin'], notes: 'Dossier RSA déposé.' },
    { date: '20 avr.', type: 'maraude', zone: 'Perpignan Centre', presta: ['Café', 'Repas chaud'] },
    { date: '12 avr.', type: 'centre', presta: ['Vêtements', 'Écoute'] },
  ],
  p3: [
    { date: '03 mai', type: 'maraude', zone: 'Perpignan Centre', presta: ['Café', 'Couverture', 'Écoute'] },
    { date: '01 mai', type: 'centre', presta: ['Douche', 'Repas chaud'] },
    { date: '27 avr.', type: 'maraude', zone: 'Perpignan Centre', presta: ['Café'] },
  ],
}

export const VENUES_JOUR: Venue[] = [
  { id: 'v1', heure: '08:42', alias: 'Marc D.', personId: 'p1', motif: ['Douche', 'Aide admin'], notes: 'Dossier RSA finalisé. Prochaine étape: RDV CCAS.', agent: 'LM' },
  { id: 'v2', heure: '08:58', alias: 'Tonio', personId: 'p3', motif: ['Courrier'], notes: '', agent: 'LM' },
  { id: 'v3', heure: '09:14', alias: 'Sophia R.', personId: null, motif: ['Premier accueil', 'Écoute'], notes: 'Première venue. 32 ans, expulsion en cours. À recontacter.', agent: 'YB' },
  { id: 'v4', heure: '09:31', alias: 'Karim B.', personId: 'p5', motif: ['Vestiaire', 'Repas'], notes: '', agent: 'YB' },
  { id: 'v5', heure: '09:47', alias: 'Marc D.', personId: 'p1', motif: ['Repas'], notes: '', agent: 'LM' },
  { id: 'v6', heure: '10:05', alias: 'Aïcha', personId: 'p2', motif: ['Aide admin', 'Écoute'], notes: 'Renouvellement titre séjour. Traduction nécessaire.', agent: 'LM' },
  { id: 'v7', heure: '10:22', alias: 'Inconnu (homme, 50 ans env.)', personId: null, motif: ['Repas', 'Douche'], notes: '', agent: 'YB' },
  { id: 'v8', heure: '10:38', alias: 'Tonio', personId: 'p3', motif: ['Repas', 'Écoute'], notes: 'Médor un peu fatigué. Voir vétérinaire bénévole.', agent: 'LM' },
  { id: 'v9', heure: '10:54', alias: 'Karim B.', personId: 'p5', motif: ['Aide admin'], notes: '', agent: 'LM' },
  { id: 'v10', heure: '11:11', alias: 'Camille V.', personId: null, motif: ['Premier accueil'], notes: 'Sortie de prison ce matin. Aucun papier.', agent: 'YB' },
]

export const STATS_HEBDO: StatsHebdo = {
  maraudes: 4,
  rencontres: 31,
  heures: '9h20',
  venuesCentre: 47,
  delta: 6,
}

export const AGENTS = [
  { initiales: 'LM', nom: 'Léna M.' },
  { initiales: 'YB', nom: 'Yann B.' },
]
