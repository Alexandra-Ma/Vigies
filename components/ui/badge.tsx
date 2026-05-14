import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border',
  {
    variants: {
      variant: {
        default: 'bg-(--color-surface-alt) text-(--color-text-muted) border-(--color-border)',
        primary: 'bg-(--color-primary-soft) text-(--color-primary) border-(--color-primary-soft)',
        success: 'bg-(--color-success-soft) text-(--color-success) border-(--color-success-soft)',
        warning: 'bg-(--color-warning-soft) text-(--color-warning) border-(--color-warning-soft)',
        danger: 'bg-(--color-danger-soft) text-(--color-danger) border-(--color-danger-soft)',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
