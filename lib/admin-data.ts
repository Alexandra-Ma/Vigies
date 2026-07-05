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

export type AdminUser = typeof ADMIN_USERS[number] & { id: string; nom: string; email: string; role: string; active: boolean }
