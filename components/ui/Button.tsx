'use client'
import { cva, type VariantProps } from 'class-variance-authority'
import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center font-semibold transition-all active:scale-[.97] cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary: 'bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-primary-hover) shadow-[0_4px_14px_var(--color-primary-soft)]',
        secondary: 'bg-(--color-surface-alt) text-(--color-text) hover:bg-(--color-border) border border-(--color-border)',
        ghost: 'bg-transparent text-(--color-text) hover:bg-(--color-surface-alt) border border-(--color-border)',
        danger: 'bg-transparent text-(--color-danger) border border-(--color-danger) hover:bg-(--color-danger-soft)',
      },
      size: {
        sm: 'h-9 px-4 text-sm rounded-xl gap-2',
        md: 'h-11 px-5 text-sm rounded-xl gap-2',
        lg: 'h-14 px-6 text-base rounded-2xl gap-3',
        xl: 'h-16 px-6 text-lg rounded-2xl gap-3',
      },
      full: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      full: false,
    },
  }
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  icon?: ReactNode
  iconRight?: ReactNode
  children?: ReactNode
}

export function Button({
  variant,
  size,
  full,
  icon,
  iconRight,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, full }), className)}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
      {iconRight && <span className="shrink-0 ml-auto">{iconRight}</span>}
    </button>
  )
}

export { buttonVariants }
