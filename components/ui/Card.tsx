import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: 'none' | 'sm' | 'md'
}

export function Card({ children, padding = 'md', className, onClick, ...props }: CardProps) {
  const paddings = { none: '', sm: 'p-3', md: 'p-4' }
  return (
    <div
      onClick={onClick}
      {...props}
      className={cn(
        'bg-(--color-surface) rounded-2xl border border-(--color-border)',
        paddings[padding],
        onClick ? 'cursor-pointer hover:shadow-sm transition-shadow' : '',
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-col gap-1 p-4 pb-3', className)} {...props} />
  )
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-[15px] font-semibold text-(--color-text) leading-tight', className)} {...props} />
  )
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-[13px] text-(--color-text-muted)', className)} {...props} />
  )
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-4 pt-0', className)} {...props} />
  )
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center px-4 pt-3 pb-4 border-t border-(--color-border) mt-3', className)}
      {...props}
    />
  )
}
