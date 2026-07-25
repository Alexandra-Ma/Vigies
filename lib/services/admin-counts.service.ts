import { prisma } from '@/lib/prisma'

export type AdminCounts = {
  users: number
  prestations: number
  prestationCategories: number
  mesureThemes: number
  mesures: number
  mesureStatuts: number
  typesMaraude: number
  tranchesAge: number
  situationsFamiliales: number
  logements: number
  ressourcesFinancieres: number
  zones: number
}

/** Compteurs des référentiels pour le rail admin (un seul aller-retour). */
export async function getAdminCounts(): Promise<AdminCounts> {
  const [
    users, prestations, prestationCategories, mesureThemes, mesures, mesureStatuts,
    typesMaraude, tranchesAge, situationsFamiliales, logements, ressourcesFinancieres, zones,
  ] = await prisma.$transaction([
    prisma.utilisateur.count(),
    prisma.prestation.count(),
    prisma.prestationCategorie.count(),
    prisma.mesureTheme.count(),
    prisma.mesure.count(),
    prisma.mesureStatut.count(),
    prisma.typeMaraude.count(),
    prisma.trancheAge.count(),
    prisma.situationFamiliale.count(),
    prisma.logement.count(),
    prisma.ressourceFinanciere.count(),
    prisma.zone.count(),
  ])
  return {
    users, prestations, prestationCategories, mesureThemes, mesures, mesureStatuts,
    typesMaraude, tranchesAge, situationsFamiliales, logements, ressourcesFinancieres, zones,
  }
}
