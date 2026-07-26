'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Database, Loader2, Check } from 'lucide-react'

type Counts = Record<string, number>

// Bouton de réinitialisation des données de test.
// Monté uniquement hors production (voir app/(app)/layout.tsx). Supprime toutes les
// données opérationnelles via POST /api/dev/reset, sans toucher à la configuration admin.
export function DevResetButton() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Counts | null>(null)
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    if (busy) return
    setOpen(false)
    setResult(null)
    setError(null)
  }

  const handleReset = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/dev/reset', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? 'Échec de la réinitialisation')
      setResult(data.counts as Counts)
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setBusy(false)
    }
  }

  const total = result ? Object.values(result).reduce((a, b) => a + b, 0) : 0

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Réinitialiser les données de test (dev)"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-(--color-warning) bg-(--color-warning-soft) text-(--color-warning) text-[12px] font-bold cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
      >
        <Database size={14} />
        Reset données (dev)
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6"
          onClick={close}
        >
          <div
            className="bg-(--color-bg) rounded-2xl w-full max-w-105 shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-2">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-(--color-danger-soft) text-(--color-danger)">
                  <AlertTriangle size={20} />
                </div>
                <div className="text-[17px] font-bold text-(--color-text)">Réinitialiser les données de test</div>
              </div>

              {!result ? (
                <div className="text-[13px] text-(--color-text-muted) leading-relaxed pl-12">
                  <p>Cette action supprime définitivement <strong>toutes</strong> les données opérationnelles :</p>
                  <p className="mt-1.5 text-(--color-text)">personnes, maraudes, rencontres, suivis, venues au centre, actions sociales et journal d'audit.</p>
                  <p className="mt-2">La configuration de l'espace admin est <strong>conservée</strong> : utilisateurs, rôles, thèmes, mesures, prestations, zones, tranches d'âge…</p>
                </div>
              ) : (
                <div className="text-[13px] text-(--color-text-muted) leading-relaxed pl-12">
                  <p className="flex items-center gap-1.5 text-(--color-success) font-semibold">
                    <Check size={15} /> {total} enregistrement{total !== 1 ? 's' : ''} supprimé{total !== 1 ? 's' : ''}.
                  </p>
                  <ul className="mt-2 space-y-0.5 tabular-nums">
                    {Object.entries(result).map(([k, v]) => (
                      <li key={k} className="flex justify-between">
                        <span>{LABELS[k] ?? k}</span>
                        <span className="font-semibold text-(--color-text)">{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {error && (
                <div className="mt-2.5 ml-12 px-3 py-2 rounded-lg bg-(--color-danger-soft) text-(--color-danger) text-[12px] font-semibold">{error}</div>
              )}
            </div>

            <div className="px-5 py-4 bg-(--color-surface) border-t border-(--color-border) flex gap-2.5 justify-end mt-3.5">
              {!result ? (
                <>
                  <button
                    onClick={close}
                    disabled={busy}
                    className="h-9 px-4 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-text) text-[13px] font-semibold cursor-pointer hover:bg-(--color-surface-alt) transition-colors disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={busy}
                    className="h-9 px-4 rounded-lg border-none text-white text-[13px] font-bold cursor-pointer bg-(--color-danger) hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {busy && <Loader2 size={14} className="animate-spin" />}
                    {busy ? 'Suppression…' : 'Tout supprimer'}
                  </button>
                </>
              ) : (
                <button
                  onClick={close}
                  className="h-9 px-4 rounded-lg border-none text-white text-[13px] font-bold cursor-pointer bg-(--color-primary) hover:bg-(--color-primary-hover) transition-colors"
                >
                  Fermer
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const LABELS: Record<string, string> = {
  persons: 'Personnes',
  maraudes: 'Maraudes',
  suivis: 'Suivis',
  center_visits: 'Venues au centre',
  social_actions: 'Actions sociales',
  audit_logs: "Journal d'audit",
}
