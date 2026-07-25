export function RankedBars({ items, color }: {
  items: { label: string; value: string | number; width: number }[]
  color: 'primary' | 'success'
}) {
  const barColor = color === 'primary' ? 'bg-(--color-primary)' : 'bg-(--color-success)'
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div key={it.label}>
          <div className="flex justify-between text-[13px] mb-1">
            <span className="font-medium text-(--color-text)">{it.label}</span>
            <span className="font-semibold text-(--color-text-muted) tabular-nums">{it.value}</span>
          </div>
          <div className="h-2 bg-(--color-surface-alt) rounded-full overflow-hidden">
            <div className={`h-full ${barColor} rounded-full`} style={{ width: `${it.width}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
