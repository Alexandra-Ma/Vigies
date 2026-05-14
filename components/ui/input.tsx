import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode
}

export function Input({ className, icon, ...props }: InputProps) {
  if (icon) {
    return (
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-text-muted) pointer-events-none">
          {icon}
        </span>
        <input
          className={cn(
            'w-full h-11 pl-10 pr-4 rounded-xl',
            'border border-(--color-border) bg-(--color-surface)',
            'text-(--color-text) text-[15px]',
            'outline-none focus:border-(--color-primary) transition-colors',
            'placeholder:text-(--color-text-faint)',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className
          )}
          {...props}
        />
      </div>
    )
  }

  return (
    <input
      className={cn(
        'w-full h-11 px-3.5 rounded-xl',
        'border border-(--color-border) bg-(--color-surface)',
        'text-(--color-text) text-[15px]',
        'outline-none focus:border-(--color-primary) transition-colors',
        'placeholder:text-(--color-text-faint)',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
}
