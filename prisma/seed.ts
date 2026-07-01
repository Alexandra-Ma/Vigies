import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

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
// Statuts de mesure
// ──────────────────────────────────────────────────────────

const MESURE_STATUTS = [
  'Engagée',
  'En cours',
  'Terminée',
  'Échec',
  'Suspendue',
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

  // Statuts de mesure (unique sur label → upsert)
  let statutsCreated = 0
  for (const label of MESURE_STATUTS) {
    const result = await prisma.mesureStatut.upsert({
      where: { label },
      update: {},
      create: { label },
    })
    if (result) statutsCreated++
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
          data: { label: categorie.label, theme_id: themeRecord.id },
        })
        catsCreated++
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

  console.log('\n✅ Seed terminé.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
