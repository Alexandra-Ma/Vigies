import * as React from 'react'
import { cn } from '@/lib/utils'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  size?: 'sm' | 'xs'
}

export function Label({ className, size = 'sm', ...props }: LabelProps) {
  return (
    <label
      className={cn(
        size === 'xs'
          ? 'text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide'
          : 'text-[13px] font-semibold text-(--color-text-muted)',
        className
      )}
      {...props}
    />
  )
}
