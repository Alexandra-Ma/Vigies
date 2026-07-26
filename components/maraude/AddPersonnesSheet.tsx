'use client'
import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { PersonneRencontree } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { PersonPicker } from './PersonPicker'

/**
 * Feuille légère pour ajouter une ou plusieurs personnes à une rencontre
 * existante (personne oubliée). Réutilise `PersonPicker`, sans étape suivi/prestations.
 */
export function AddPersonnesSheet({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (personnes: PersonneRencontree[]) => Promise<void>
}) {
  const [personnes, setPersonnes] = useState<PersonneRencontree[]>([])
  const [addingPerson, setAddingPerson] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setPersonnes([]); setAddingPerson(true); setSaving(false)
      }, 350)
      return () => clearTimeout(t)
    }
  }, [open])

  const handleSubmit = async () => {
    setSaving(true)
    try {
      await onSubmit(personnes)
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showClose>
        <SheetHeader>
          <SheetDescription>Rencontre existante</SheetDescription>
          <SheetTitle>Ajouter une personne</SheetTitle>
        </SheetHeader>

        <SheetBody>
          <PersonPicker value={personnes} onChange={setPersonnes} onAddingChange={setAddingPerson} />

          <Button
            size="lg" full
            icon={<Check size={16} strokeWidth={2.5} />}
            onClick={handleSubmit}
            disabled={personnes.length === 0 || addingPerson || saving}
          >
            {saving ? 'Enregistrement…' : `Ajouter${personnes.length > 1 ? ` (${personnes.length})` : ''}`}
          </Button>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
