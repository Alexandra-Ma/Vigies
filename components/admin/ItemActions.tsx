import { Settings, X } from 'lucide-react'

/** Boutons d'action Modifier / Supprimer d'une ligne ou carte admin. */
export function ItemActions({ onEdit, onDelete, editTitle = 'Modifier', deleteTitle = 'Supprimer' }: {
  onEdit?: () => void
  onDelete?: () => void
  editTitle?: string
  deleteTitle?: string
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      {onEdit && (
        <button
          onClick={onEdit}
          title={editTitle}
          className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-primary-soft) hover:text-(--color-primary) transition-colors"
        >
          <Settings size={14} />
        </button>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          title={deleteTitle}
          className="w-7 h-7 rounded-md flex items-center justify-center text-(--color-text-muted) border-none bg-transparent cursor-pointer hover:bg-(--color-danger-soft) hover:text-(--color-danger) transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
