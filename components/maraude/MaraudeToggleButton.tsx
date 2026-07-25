'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Play, Square, Loader } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { updateMaraude } from '@/lib/api/maraudes'

export function MaraudeToggleButton({ id, ended }: { id: string; ended: boolean }) {
  const router = useRouter()
  const [toggling, setToggling] = useState(false)

  const handleToggle = async () => {
    if (toggling) return
    setToggling(true)
    try {
      await updateMaraude(id, { end_time: ended ? null : new Date().toISOString() })
      router.refresh()
    } finally {
      setToggling(false)
    }
  }

  return (
    <Button
      variant={ended ? 'secondary' : 'danger'}
      size="sm"
      className="shrink-0"
      disabled={toggling}
      icon={toggling ? <Loader size={13} className="animate-spin" /> : ended ? <Play size={13} fill="currentColor" /> : <Square size={13} fill="currentColor" />}
      onClick={handleToggle}
    >
      {ended ? 'Reprendre' : 'Terminer'}
    </Button>
  )
}
