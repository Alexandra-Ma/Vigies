import { cn } from '@/lib/utils'

export function InlineError({ message, className }: { message: string | null; className?: string }) {
  if (!message) return null
  return (
    <div
      className={cn(
        'px-4 py-3 rounded-xl bg-(--color-danger-soft) text-(--color-danger) text-[13px] font-semibold',
        className,
      )}
      role="alert"
    >
      {message}
    </div>
  )
}
