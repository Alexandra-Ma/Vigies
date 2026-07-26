import { prisma } from '@/lib/prisma'

// Versions « actives / publiées » des référentiels, pour l'UI (saisie, suivi).
// Mêmes filtres que les routes /api/referentiels/*.

export function listLogementsActifs() {
  return prisma.logement.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listRessourcesActives() {
  return prisma.ressourceFinanciere.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listTranchesAgeActives() {
  return prisma.trancheAge.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listSituationsFamilialesActives() {
  return prisma.situationFamiliale.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listTypesMaraudeActifs() {
  return prisma.typeMaraude.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listZonesActives() {
  return prisma.zone.findMany({ where: { archived: false }, orderBy: { label: 'asc' } })
}

export function listMesureThemesPublies() {
  return prisma.mesureTheme.findMany({
    where: { archived: false },
    orderBy: { label: 'asc' },
    include: {
      categories: {
        where: { archived: false },
        orderBy: { label: 'asc' },
        include: { mesures: { where: { archived: false }, orderBy: { label: 'asc' } } },
      },
    },
  })
}

export function listMesureStatutsPublies() {
  return prisma.mesureStatut.findMany({
    where: { is_published: true },
    orderBy: { sort_order: 'asc' },
    select: { id: true, label: true, color: true, sort_order: true, is_default: true, is_terminal: true },
  })
}

/** Tous les référentiels d'un suivi en un seul aller-retour. */
export async function getSuiviReferentiels() {
  const [logements, ressources, tranchesAge, situationsFamiliales, typesMaraude, zones, mesureThemes, mesureStatuts] =
    await Promise.all([
      listLogementsActifs(),
      listRessourcesActives(),
      listTranchesAgeActives(),
      listSituationsFamilialesActives(),
      listTypesMaraudeActifs(),
      listZonesActives(),
      listMesureThemesPublies(),
      listMesureStatutsPublies(),
    ])
  return { logements, ressources, tranchesAge, situationsFamiliales, typesMaraude, zones, mesureThemes, mesureStatuts }
}
