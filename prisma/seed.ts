import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { PERMISSIONS } from '../lib/admin-data'

const adapter = new PrismaPg(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

const BCRYPT_ROUNDS = 12

// ──────────────────────────────────────────────────────────
// Logements
// ──────────────────────────────────────────────────────────

const LOGEMENTS = [
  'Logement public',
  'Logement ADOMA',
  'Logement privé',
  'Hébergement tiers',
  'Urgence',
  'CHRS',
  'Caravane',
  'Squat',
  'Tente',
  'Bidonville',
  'Rue',
  'IML',
  'Maison de retraite',
  'ACT',
  'Maison relais',
  'LHSS',
]

// ──────────────────────────────────────────────────────────
// Ressources financières
// ──────────────────────────────────────────────────────────

const RESSOURCES = [
  'Sans ressources',
  'RSA socle',
  'RSA activité',
  'RSA majoré',
  'AAH',
  'Pôle Emploi',
  'Garantie Jeune',
  'Formation / travail',
  'Retraite',
]

// ──────────────────────────────────────────────────────────
// Tranches d'âge
// ──────────────────────────────────────────────────────────

const TRANCHES_AGE = [
  '0-6 ans',
  '7-15 ans',
  '16-24 ans',
  '25-36 ans',
  '37-45 ans',
  '46-59 ans',
  '60 ans et +',
]

// ──────────────────────────────────────────────────────────
// Situations familiales
// ──────────────────────────────────────────────────────────

const SITUATIONS_FAMILIALES = [
  'Personne seule',
  'Famille monoparentale',
  'Couple sans enfant',
  'Couple avec enfant',
]

// ──────────────────────────────────────────────────────────
// Types de maraude
// ──────────────────────────────────────────────────────────

const TYPES_MARAUDE = [
  'Jeunes maraude mixte',
  'Famille maraude mixte',
  'EMR',
]

// ──────────────────────────────────────────────────────────
// Zones (stationnement)
// ──────────────────────────────────────────────────────────

const ZONES = [
  'Perpignan',
  'Pia',
  'Rivesaltes',
  'Bompas',
  'Cabestany',
  'Argelès-sur-Mer',
  'Canet',
  'Sainte-Marie',
  'Corneilla-del-Vercol',
  'Elne',
  'Ille-sur-Têt',
  'Le Soler',
  'Salses-le-Château',
  'Saint-Laurent-de-la-Salanque',
  'Hors département',
]

// ──────────────────────────────────────────────────────────
// Statuts de mesure
// ──────────────────────────────────────────────────────────

const MESURE_STATUTS: {
  label: string
  color: string
  sort_order: number
  is_default: boolean
  is_terminal: boolean
}[] = [
  { label: 'En cours',  color: '#D97706', sort_order: 0, is_default: false, is_terminal: false },
  { label: 'Engagée',   color: '#4F46E5', sort_order: 1, is_default: true,  is_terminal: false },
  { label: 'Terminée',  color: '#059669', sort_order: 2, is_default: false, is_terminal: true },
  { label: 'Échec',     color: '#DC2626', sort_order: 3, is_default: false, is_terminal: false },
  { label: 'Suspendue', color: '#6B7280', sort_order: 4, is_default: false, is_terminal: false },
]

// ──────────────────────────────────────────────────────────
// Hiérarchie Thème → Catégorie → Mesure
// ──────────────────────────────────────────────────────────

const THEMES = [
  {
    label: 'Santé',
    color: '#DC2626',
    categories: [
      {
        label: 'Accès aux droits',
        mesures: ['CPAM', 'RSI', 'MSA', 'CMUB', 'ACS', 'AME'],
      },
      {
        label: 'Accès aux soins',
        mesures: ['Vaccination', 'Addiction', 'Secours exceptionnels', 'Bien-être'],
      },
      {
        label: 'Prévention santé',
        mesures: [
          'CLAT', 'MDPH', 'SESSAD', 'PA/PH', 'PMI',
          'Hygiène / salubrité / sécurité', 'ARS', 'Gestion pharmacie',
        ],
      },
    ],
  },
  {
    label: 'Mesure enfance',
    color: '#0891B2',
    categories: [
      {
        label: 'Type de mesure',
        mesures: ['Placement', 'Éducative'],
      },
    ],
  },
  {
    label: 'Logement · ASLL',
    color: '#7C3AED',
    categories: [
      {
        label: 'ASLL — Projet',
        mesures: [
          'Médiation', 'Habitat adapté PDALPD', 'Bailleurs publics',
          'Bailleurs privés', 'Résidence préfectorale', 'DALO', 'DAHO', 'SIAO', 'PSA',
        ],
      },
      {
        label: 'ASLL — Accès',
        mesures: [
          'Médiation', 'CLAFI', 'Chantier école', 'Aide sociale',
          'PIE', 'Assurance', 'ADL bail', 'ERDF/Eau',
        ],
      },
      {
        label: 'ASLL — Maintien',
        mesures: [
          'Médiation', 'Apurement loyer', 'Apurement énergies',
          'Appropriation logement', 'Appropriation quartier',
        ],
      },
    ],
  },
  {
    label: 'Médiation',
    color: '#D97706',
    categories: [
      {
        label: 'Tiers concerné',
        mesures: [
          'CA', 'CG', 'CPAM/RSI/RSA', 'MDPH', 'Caisse retraite', 'Pôle Emploi',
          'Banque', 'Assurance', 'Centre des impôts', 'Aide juridictionnelle',
          'Naturalisation', 'Préfecture', 'Autorités gestionnaires', 'Commune',
        ],
      },
      {
        label: 'Finalité',
        mesures: ['Régularisation de droits', 'Accès aux droits', 'Rappels de devoirs'],
      },
    ],
  },
  {
    label: 'Budget',
    color: '#059669',
    categories: [
      {
        label: 'Actions',
        mesures: [
          'Normalisation bancaire', 'Épargne', 'Succession',
          'Appropriation docs admin.', 'Aide au crédit',
          'Recours OMP/PV', 'Résorption de dettes', 'Aides financières',
        ],
      },
    ],
  },
  {
    label: 'Insertion',
    color: '#4F46E5',
    categories: [
      {
        label: 'Orientation',
        mesures: ['CG/CER', 'MLJ', 'Pôle Emploi', 'Chambre de commerce/AGRI', 'MDE'],
      },
      {
        label: 'Aides',
        mesures: ['CV & lettre de motivation', 'Aides aux déclarations'],
      },
    ],
  },
]

// ──────────────────────────────────────────────────────────
// Catégories de prestations
// ──────────────────────────────────────────────────────────

const PRESTA_CATEGORIES = [
  { label: 'Administratif', color: '#4F46E5' },
  { label: 'Médical', color: '#DC2626' },
  { label: 'Hygiène', color: '#0891B2' },
  { label: 'Alimentation', color: '#D97706' },
  { label: 'Écoute / lien', color: '#059669' },
  { label: 'Hébergement', color: '#7C3AED' },
  { label: 'Matériel', color: '#0D7C7E' },
]

// ──────────────────────────────────────────────────────────
// Prestations
//
// Référentiel unique reconstitué à partir des 3 listes historiques en dur :
// ADMIN_PRESTATIONS (panel admin), PRESTATIONS (saisie maraude) et
// OBJETS_ACCUEIL (saisie centre) — cf. lib/admin-data.ts / lib/data.ts.
// Les `contexts` ont été élargis pour couvrir tous les usages trouvés dans
// ces 3 listes (ex : douche/aide administrative/hébergement 115 étaient
// centre-only côté admin mais utilisées aussi en maraude).
// ──────────────────────────────────────────────────────────

const PRESTATIONS_SEED: {
  label: string
  categorie: string
  icon: string
  active: boolean
  contexts: ('MARAUDE' | 'CENTRE')[]
}[] = [
  { label: 'Café', categorie: 'Alimentation', icon: 'Coffee', active: true, contexts: ['MARAUDE'] },
  { label: 'Repas chaud', categorie: 'Alimentation', icon: 'Utensils', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Couverture', categorie: 'Matériel', icon: 'BedDouble', active: true, contexts: ['MARAUDE'] },
  { label: 'Vêtements', categorie: 'Matériel', icon: 'Shirt', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Kit hygiène', categorie: 'Hygiène', icon: 'Sparkles', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Douche', categorie: 'Hygiène', icon: 'Droplets', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Laverie', categorie: 'Hygiène', icon: 'RefreshCw', active: true, contexts: ['CENTRE'] },
  { label: 'Soin médical', categorie: 'Médical', icon: 'Pill', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Permanence infirmière', categorie: 'Médical', icon: 'Stethoscope', active: true, contexts: ['CENTRE'] },
  { label: 'Soutien psy', categorie: 'Médical', icon: 'Heart', active: false, contexts: ['CENTRE'] },
  { label: 'Écoute', categorie: 'Écoute / lien', icon: 'Heart', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Lien familial', categorie: 'Écoute / lien', icon: 'Phone', active: true, contexts: ['CENTRE'] },
  { label: 'Aide administrative', categorie: 'Administratif', icon: 'FileText', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Domiciliation / courrier', categorie: 'Administratif', icon: 'Mail', active: true, contexts: ['CENTRE'] },
  { label: 'Orientation 115', categorie: 'Administratif', icon: 'Phone', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Orientation CPAM/CCAS', categorie: 'Administratif', icon: 'Compass', active: true, contexts: ['CENTRE'] },
  { label: 'Orientation CSAPA', categorie: 'Administratif', icon: 'Compass', active: true, contexts: ['MARAUDE'] },
  { label: 'Hébergement 115', categorie: 'Hébergement', icon: 'Home', active: true, contexts: ['MARAUDE', 'CENTRE'] },
  { label: 'Hébergement femmes', categorie: 'Hébergement', icon: 'Home', active: true, contexts: ['CENTRE'] },
  { label: 'Premier accueil', categorie: 'Écoute / lien', icon: 'UserPlus', active: true, contexts: ['CENTRE'] },
]

// ──────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────

// Seed une liste simple (sans unique) : ne crée que les absents par label
async function seedSimple<T extends { label: string }>(
  model: { findFirst: (args: { where: { label: string } }) => Promise<T | null>, create: (args: { data: { label: string } }) => Promise<T> },
  labels: string[],
  entityName: string,
) {
  let created = 0
  for (const label of labels) {
    const existing = await model.findFirst({ where: { label } })
    if (!existing) {
      await model.create({ data: { label } })
      created++
    }
  }
  console.log(`  ✓ ${entityName} : ${created} créé(s), ${labels.length - created} déjà présent(s)`)
}

async function main() {
  console.log('🌱 Seeding référentiels…\n')

  // Logements
  await seedSimple(prisma.logement, LOGEMENTS, 'Logements')

  // Ressources financières
  await seedSimple(prisma.ressourceFinanciere, RESSOURCES, 'Ressources financières')

  // Zones
  await seedSimple(prisma.zone, ZONES, 'Zones')

  // Tranches d'âge
  await seedSimple(prisma.trancheAge, TRANCHES_AGE, "Tranches d'âge")

  // Situations familiales
  await seedSimple(prisma.situationFamiliale, SITUATIONS_FAMILIALES, 'Situations familiales')

  // Types de maraude
  await seedSimple(prisma.typeMaraude, TYPES_MARAUDE, 'Types de maraude')

  // Statuts de mesure (unique sur label → upsert)
  for (const { label, ...fields } of MESURE_STATUTS) {
    await prisma.mesureStatut.upsert({
      where: { label },
      update: fields,
      create: { label, ...fields },
    })
  }
  console.log(`  ✓ Statuts de mesure : ${MESURE_STATUTS.length} traité(s)`)

  // Hiérarchie thème → catégorie → mesure
  let themesCreated = 0, catsCreated = 0, mesuresCreated = 0
  for (const theme of THEMES) {
    const themeRecord = await prisma.mesureTheme.upsert({
      where: { label: theme.label },
      update: { color: theme.color },
      create: { label: theme.label, color: theme.color },
    })
    if (themeRecord) themesCreated++

    for (const categorie of theme.categories) {
      let categorieRecord = await prisma.mesureCategorie.findFirst({
        where: { label: categorie.label, theme_id: themeRecord.id },
      })
      if (!categorieRecord) {
        categorieRecord = await prisma.mesureCategorie.create({
          // Toutes les catégories seed correspondent aux anciens enums de
          // situation finale → flaguées pour la checklist de clôture.
          data: { label: categorie.label, theme_id: themeRecord.id, situation_finale: true },
        })
        catsCreated++
      } else if (!categorieRecord.situation_finale) {
        categorieRecord = await prisma.mesureCategorie.update({
          where: { id: categorieRecord.id },
          data: { situation_finale: true },
        })
      }

      for (const mesureLabel of categorie.mesures) {
        const existing = await prisma.mesure.findFirst({
          where: { label: mesureLabel, categorie_id: categorieRecord.id },
        })
        if (!existing) {
          await prisma.mesure.create({
            data: { label: mesureLabel, categorie_id: categorieRecord.id },
          })
          mesuresCreated++
        }
      }
    }
  }
  console.log(`  ✓ MesureTheme : ${THEMES.length} thèmes traités`)
  console.log(`  ✓ MesureCategorie : ${catsCreated} créée(s)`)
  console.log(`  ✓ Mesure : ${mesuresCreated} créée(s)`)

  // Catégories de prestations
  const categorieIdByLabel = new Map<string, string>()
  for (const cat of PRESTA_CATEGORIES) {
    const record = await prisma.prestationCategorie.upsert({
      where: { label: cat.label },
      update: { color: cat.color },
      create: { label: cat.label, color: cat.color },
    })
    categorieIdByLabel.set(cat.label, record.id)
  }
  console.log(`  ✓ PrestationCategorie : ${PRESTA_CATEGORIES.length} traitée(s)`)

  // Prestations
  let prestationsCreated = 0
  for (const presta of PRESTATIONS_SEED) {
    const categorie_id = categorieIdByLabel.get(presta.categorie)
    if (!categorie_id) throw new Error(`Catégorie inconnue pour la prestation "${presta.label}" : ${presta.categorie}`)

    const existing = await prisma.prestation.findFirst({
      where: { label: presta.label, categorie_id },
    })
    if (!existing) {
      await prisma.prestation.create({
        data: {
          label: presta.label,
          icon: presta.icon,
          active: presta.active,
          contexts: presta.contexts,
          categorie_id,
        },
      })
      prestationsCreated++
    }
  }
  console.log(`  ✓ Prestation : ${prestationsCreated} créée(s), ${PRESTATIONS_SEED.length - prestationsCreated} déjà présente(s)`)

  // ── Rôles & permissions ──
  const roleAdmin = await prisma.role.upsert({
    where: { key: 'ADMINISTRATEUR' },
    update: {},
    create: { key: 'ADMINISTRATEUR', label: 'Administrateur', description: 'Accès complet, gère utilisateurs et paramètres' },
  })
  const roleUser = await prisma.role.upsert({
    where: { key: 'UTILISATEUR' },
    update: {},
    create: { key: 'UTILISATEUR', label: 'Utilisateur', description: 'Accès terrain, lecture/écriture' },
  })
  console.log('  ✓ Rôles : Administrateur, Utilisateur')

  const permissionIdByKey = new Map<string, string>()
  for (const p of PERMISSIONS) {
    const rec = await prisma.permission.upsert({
      where: { key: p.id },
      update: { label: p.label, category: p.cat },
      create: { key: p.id, label: p.label, category: p.cat },
    })
    permissionIdByKey.set(p.id, rec.id)
  }
  console.log(`  ✓ Permissions : ${PERMISSIONS.length} traitée(s)`)

  const ADMIN_PERMS = PERMISSIONS.map(p => p.id)
  const USER_PERMS = PERMISSIONS
    .filter(p => !p.id.startsWith('admin.') && p.id !== 'people.delete' && p.id !== 'stats.export')
    .map(p => p.id)

  async function syncRolePermissions(roleId: string, permKeys: string[]) {
    await prisma.rolePermission.deleteMany({ where: { role_id: roleId } })
    await prisma.rolePermission.createMany({
      data: permKeys.map(key => ({ role_id: roleId, permission_id: permissionIdByKey.get(key)! })),
    })
  }
  await syncRolePermissions(roleAdmin.id, ADMIN_PERMS)
  await syncRolePermissions(roleUser.id, USER_PERMS)
  console.log('  ✓ RolePermission : Administrateur (toutes), Utilisateur (lecture/écriture terrain)')

  // ── Compte Administrateur bootstrap ──
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminEmail || !adminPassword) {
    console.warn('  ⚠️  ADMIN_EMAIL / ADMIN_PASSWORD non définis — bootstrap admin ignoré.')
  } else {
    const password_hash = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS)
    await prisma.utilisateur.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        nom: 'Masvidal',
        prenom: 'Alexandra',
        email: adminEmail,
        password_hash,
        role_id: roleAdmin.id,
        statut: 'ACTIVE',
      },
    })
    console.log(`  ✓ Compte Administrateur bootstrap : ${adminEmail}`)
  }

  console.log('\n✅ Seed terminé.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
