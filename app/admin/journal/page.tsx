import { Settings } from 'lucide-react'

export default function JournalPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-(--color-text-muted)">
      <Settings size={40} className="text-(--color-text-faint)" />
      <div className="text-[14px] font-semibold">Journal d'audit</div>
      <div className="text-[12px]">À spécifier</div>
    </div>
  )
}
