import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full px-3.5 py-3 rounded-xl',
        'border border-(--color-border) bg-(--color-surface)',
        'text-(--color-text) text-[14px]',
        'outline-none focus:border-(--color-primary) transition-colors',
        'placeholder:text-(--color-text-faint)',
        'resize-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
}
