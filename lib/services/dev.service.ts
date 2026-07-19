import { prisma } from '@/lib/prisma'

// Réinitialisation des données de test.
// Supprime TOUTES les données opérationnelles (personnes, maraudes, rencontres,
// suivis, venues au centre, actions sociales, journal d'audit) SANS toucher à la
// configuration de l'espace admin : utilisateurs/rôles/sessions et tous les
// référentiels (thèmes, mesures, statuts, prestations, zones, tranches d'âge…).
//
// L'ordre respecte les contraintes de clés étrangères ; les suppressions en
// cascade (onDelete: Cascade) prennent en charge les tables enfants :
//   - SuiviMaraude → SuiviMaraudePersonne, SuiviPersonneSituation,
//     SuiviPersonneAccompagnement, SuiviJournalEntry, SuiviRencontreEvent
//   - CenterVisit  → CenterVisitPerson
//   - Maraude      → Rencontre → RencontrePersonne
export async function resetOperationalData() {
  const [socialActions, suivis, centerVisits, maraudes, auditLogs, persons] =
    await prisma.$transaction([
      prisma.socialAction.deleteMany(),
      prisma.suiviMaraude.deleteMany(),
      prisma.centerVisit.deleteMany(),
      prisma.maraude.deleteMany(),
      prisma.auditLog.deleteMany(),
      prisma.person.deleteMany(),
    ])

  return {
    social_actions: socialActions.count,
    suivis: suivis.count,
    center_visits: centerVisits.count,
    maraudes: maraudes.count,
    audit_logs: auditLogs.count,
    persons: persons.count,
  }
}
