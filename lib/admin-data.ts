export const ADMIN_ROLES = [
  { id: 'admin',       label: 'Administrateur',    desc: 'Accès complet, gère utilisateurs et paramètres', color: 'danger'  as const },
  { id: 'coord',       label: 'Coordinateur·rice', desc: 'Planifie maraudes, voit toutes les fiches',       color: 'primary' as const },
  { id: 'maraudeur',   label: 'Maraudeur·euse',    desc: 'Saisie terrain mobile, lecture fiches',           color: 'success' as const },
  { id: 'accueil',     label: "Agent·e d'accueil", desc: 'Saisie au centre, gère venues',                   color: 'warning' as const },
  { id: 'observateur', label: 'Observateur·rice',  desc: 'Lecture seule (stats, rapports)',                 color: 'muted'   as const },
]

export const ADMIN_USERS = [
  { id: 'u1', initials: 'LM', nom: 'Léna Mercier',     email: 'l.mercier@asso-vigies.fr',  role: 'admin',       active: true,  last: "À l'instant",        maraudes: 47 },
  { id: 'u2', initials: 'YB', nom: 'Yann Berthier',    email: 'y.berthier@asso-vigies.fr', role: 'accueil',     active: true,  last: 'Il y a 14 min',       maraudes: 0 },
  { id: 'u3', initials: 'JD', nom: 'Jeanne Daoud',     email: 'j.daoud@asso-vigies.fr',    role: 'coord',       active: true,  last: 'Hier 22:14',          maraudes: 89 },
  { id: 'u4', initials: 'SF', nom: 'Saïd Fakhar',      email: 's.fakhar@asso-vigies.fr',   role: 'maraudeur',   active: true,  last: 'Hier 21:48',          maraudes: 62 },
  { id: 'u5', initials: 'CB', nom: 'Camille Bonnet',   email: 'c.bonnet@asso-vigies.fr',   role: 'maraudeur',   active: true,  last: 'Il y a 3 jours',      maraudes: 34 },
  { id: 'u6', initials: 'TH', nom: 'Thomas Hernandez', email: 't.hernandez@gmail.com',     role: 'maraudeur',   active: false, last: 'Il y a 2 mois',       maraudes: 12 },
  { id: 'u7', initials: 'AP', nom: 'Anna Pruvost',     email: 'a.pruvost@cd66.fr',         role: 'observateur', active: true,  last: 'La semaine dernière', maraudes: 0 },
  { id: 'u8', initials: 'MO', nom: 'Marina Olivetti',  email: 'm.olivetti@asso-vigies.fr', role: 'accueil',     active: true,  last: 'Il y a 2 jours',      maraudes: 0 },
]

export const PRESTA_CATEGORIES = [
  { id: 'admin',   label: 'Administratif', color: '#4F46E5', count: 4 },
  { id: 'medical', label: 'Médical',       color: '#DC2626', count: 3 },
  { id: 'hygiene', label: 'Hygiène',       color: '#0891B2', count: 3 },
  { id: 'alim',    label: 'Alimentation',  color: '#D97706', count: 2 },
  { id: 'ecoute',  label: 'Écoute / lien', color: '#059669', count: 2 },
  { id: 'hebrg',   label: 'Hébergement',   color: '#7C3AED', count: 2 },
  { id: 'mat',     label: 'Matériel',      color: '#0D7C7E', count: 2 },
]

export const ADMIN_PRESTATIONS = [
  { id: 'cafe',        label: 'Café',                     catId: 'alim',    icon: 'Coffee',   active: true,  context: ['maraude'],           uses: 412 },
  { id: 'repas',       label: 'Repas chaud',              catId: 'alim',    icon: 'Utensils', active: true,  context: ['maraude', 'centre'], uses: 176 },
  { id: 'couverture',  label: 'Couverture',               catId: 'mat',     icon: 'BedDouble',active: true,  context: ['maraude'],           uses: 287 },
  { id: 'vetements',   label: 'Vêtements',                catId: 'mat',     icon: 'Shirt',    active: true,  context: ['maraude', 'centre'], uses: 98 },
  { id: 'kit-hyg',     label: 'Kit hygiène',              catId: 'hygiene', icon: 'Sparkles', active: true,  context: ['maraude', 'centre'], uses: 198 },
  { id: 'douche',      label: 'Douche',                   catId: 'hygiene', icon: 'Droplets', active: true,  context: ['centre'],            uses: 142 },
  { id: 'laverie',     label: 'Laverie',                  catId: 'hygiene', icon: 'RefreshCw',active: true,  context: ['centre'],            uses: 38 },
  { id: 'medical',     label: 'Soin médical',             catId: 'medical', icon: 'Pill',     active: true,  context: ['maraude', 'centre'], uses: 47 },
  { id: 'medic-inf',   label: 'Permanence infirmière',    catId: 'medical', icon: 'Stethoscope',active:true,  context: ['centre'],           uses: 22 },
  { id: 'medic-psy',   label: 'Soutien psy',              catId: 'medical', icon: 'Heart',    active: false, context: ['centre'],            uses: 8 },
  { id: 'ecoute',      label: 'Écoute',                   catId: 'ecoute',  icon: 'Heart',    active: true,  context: ['maraude', 'centre'], uses: 234 },
  { id: 'lien-fam',    label: 'Lien familial',            catId: 'ecoute',  icon: 'Phone',    active: true,  context: ['centre'],            uses: 14 },
  { id: 'aide-admin',  label: 'Aide administrative',      catId: 'admin',   icon: 'FileText', active: true,  context: ['centre'],            uses: 67 },
  { id: 'courrier',    label: 'Domiciliation / courrier', catId: 'admin',   icon: 'Mail',     active: true,  context: ['centre'],            uses: 124 },
  { id: 'orient-115',  label: 'Orientation 115',          catId: 'admin',   icon: 'Phone',    active: true,  context: ['maraude', 'centre'], uses: 89 },
  { id: 'orient-cpam', label: 'Orientation CPAM/CCAS',    catId: 'admin',   icon: 'Compass',  active: true,  context: ['centre'],            uses: 41 },
  { id: 'hebrg-115',   label: 'Hébergement 115',          catId: 'hebrg',   icon: 'Home',     active: true,  context: ['centre'],            uses: 56 },
  { id: 'hebrg-fem',   label: 'Hébergement femmes',       catId: 'hebrg',   icon: 'Home',     active: true,  context: ['centre'],            uses: 19 },
] as const satisfies {
  id: string; label: string; catId: string; icon: string
  active: boolean; context: string[]; uses: number
}[]

export const PERMISSIONS = [
  { id: 'maraude.read',  cat: 'Maraudes',       label: 'Voir les maraudes' },
  { id: 'maraude.write', cat: 'Maraudes',       label: 'Démarrer / saisir une maraude' },
  { id: 'centre.read',   cat: 'Centre',         label: 'Voir les venues au centre' },
  { id: 'centre.write',  cat: 'Centre',         label: 'Saisir des venues' },
  { id: 'people.read',   cat: 'Personnes',      label: 'Consulter les fiches' },
  { id: 'people.write',  cat: 'Personnes',      label: 'Créer / modifier des fiches' },
  { id: 'people.delete', cat: 'Personnes',      label: 'Supprimer une fiche (RGPD)' },
  { id: 'stats.read',    cat: 'Statistiques',   label: 'Consulter les statistiques' },
  { id: 'stats.export',  cat: 'Statistiques',   label: 'Exporter rapports / données' },
  { id: 'admin.users',   cat: 'Administration', label: 'Gérer les utilisateurs' },
  { id: 'admin.config',  cat: 'Administration', label: 'Gérer prestations & catégories' },
]

export const ROLE_PERMS: Record<string, string[]> = {
  admin:       PERMISSIONS.map(p => p.id),
  coord:       ['maraude.read', 'maraude.write', 'centre.read', 'centre.write', 'people.read', 'people.write', 'stats.read', 'stats.export'],
  maraudeur:   ['maraude.read', 'maraude.write', 'centre.read', 'people.read', 'people.write', 'stats.read'],
  accueil:     ['centre.read', 'centre.write', 'people.read', 'people.write', 'stats.read'],
  observateur: ['maraude.read', 'centre.read', 'people.read', 'stats.read'],
}

export const PRESTA_ICON_NAMES = ['Coffee','Utensils','BedDouble','Shirt','Sparkles','Droplets','Pill','Heart','FileText','Mail','Phone','Compass','Home'] as const

export type AdminUser = typeof ADMIN_USERS[number] & { id: string; nom: string; email: string; role: string; active: boolean }
export type PrestaCategory = { id: string; label: string; color: string; count: number }
export type AdminPrestation = { id: string; label: string; catId: string; icon: string; active: boolean; context: string[]; uses: number }
