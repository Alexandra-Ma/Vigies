const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']

function monthLabel(key: string): string {
  const m = Number(key.split('-')[1])
  return MONTHS[m - 1] ?? key
}

export function MonthlyBarChart({ data }: { data: { month: string; maraude: number; centre: number }[] }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.maraude, d.centre)))

  return (
    <>
      <div className="flex items-end gap-1.5 sm:gap-3 h-32 sm:h-40">
        {data.map((m) => (
          <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex items-end gap-1 flex-1">
              <div
                className="flex-1 rounded-t-md bg-(--color-primary) opacity-80"
                style={{ height: `${(m.maraude / max) * 100}%` }}
                title={`${m.maraude} rencontres`}
              />
              <div
                className="flex-1 rounded-t-md bg-(--color-success) opacity-70"
                style={{ height: `${(m.centre / max) * 100}%` }}
                title={`${m.centre} venues centre`}
              />
            </div>
            <span className="text-[11px] font-semibold text-(--color-text-muted)">{monthLabel(m.month)}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-4 mt-3">
        <div className="flex items-center gap-1.5 text-[12px] text-(--color-text-muted)">
          <div className="w-3 h-3 rounded-sm bg-(--color-primary) opacity-80" />Rencontres maraude
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-(--color-text-muted)">
          <div className="w-3 h-3 rounded-sm bg-(--color-success) opacity-70" />Venues centre
        </div>
      </div>
    </>
  )
}
