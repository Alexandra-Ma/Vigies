'use client'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

const Sheet = DialogPrimitive.Root
const SheetTrigger = DialogPrimitive.Trigger
const SheetClose = DialogPrimitive.Close
const SheetPortal = DialogPrimitive.Portal

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-50 bg-black/50',
        'transition-opacity duration-300',
        'data-[state=closed]:opacity-0 data-[state=open]:opacity-100',
        className
      )}
      {...props}
    />
  )
}

interface SheetContentProps extends React.ComponentProps<typeof DialogPrimitive.Content> {
  side?: 'bottom' | 'right'
  showClose?: boolean
}

function SheetContent({
  side = 'bottom',
  showClose = true,
  className,
  children,
  ...props
}: SheetContentProps) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Content
        className={cn(
          'fixed z-50 bg-(--color-bg) shadow-2xl',
          'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          side === 'bottom' && [
            'bottom-0 left-0 right-0',
            'rounded-t-3xl max-h-[90vh] flex flex-col',
            'data-[state=closed]:translate-y-full data-[state=open]:translate-y-0',
          ],
          side === 'right' && [
            'right-0 top-0 bottom-0 w-105',
            'data-[state=closed]:translate-x-full data-[state=open]:translate-x-0',
          ],
          className
        )}
        {...props}
      >
        {side === 'bottom' && (
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 rounded-full bg-(--color-border)" />
          </div>
        )}
        {children}
        {showClose && (
          <DialogPrimitive.Close className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center bg-(--color-surface-alt) text-(--color-text) hover:bg-(--color-border) transition-colors cursor-pointer">
            <X size={18} />
            <span className="sr-only">Fermer</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 pb-4 shrink-0', className)} {...props} />
}

function SheetBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex-1 overflow-y-auto px-5 pb-6 space-y-4', className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn('text-[19px] font-bold text-(--color-text) mt-0.5', className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-[11px] font-bold text-(--color-text-faint) uppercase tracking-wide', className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetTitle,
  SheetDescription,
}
