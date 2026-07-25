// Icônes des prestations — source unique (remplace 4 copies divergentes d'ICON_MAP).
// Zéro dépendance hors lucide → importable côté client sans embarquer Zod.

import type { LucideIcon } from 'lucide-react'
import {
  Coffee, Utensils, BedDouble, Shirt, Sparkles, Droplets,
  RefreshCw, Pill, Stethoscope, Heart, FileText, Mail,
  Phone, Compass, Home, UserPlus,
} from 'lucide-react'

export const PRESTATION_ICON_NAMES = [
  'Coffee', 'Utensils', 'BedDouble', 'Shirt', 'Sparkles', 'Droplets',
  'RefreshCw', 'Pill', 'Stethoscope', 'Heart', 'FileText', 'Mail',
  'Phone', 'Compass', 'Home', 'UserPlus',
] as const

export type PrestationIconName = (typeof PRESTATION_ICON_NAMES)[number]

/** Record complet, typé sur l'enum → erreur TS si un nom n'a pas d'icône */
export const PRESTATION_ICONS: Record<PrestationIconName, LucideIcon> = {
  Coffee, Utensils, BedDouble, Shirt, Sparkles, Droplets,
  RefreshCw, Pill, Stethoscope, Heart, FileText, Mail,
  Phone, Compass, Home, UserPlus,
}

/** Accès sûr depuis une string API — null si nom inconnu */
export function getPrestationIcon(name: string): LucideIcon | null {
  return (PRESTATION_ICONS as Record<string, LucideIcon>)[name] ?? null
}
