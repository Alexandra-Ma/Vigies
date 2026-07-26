import { initialsOf } from '@/lib/person'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'success' | 'warning'
}

const sizes = {
  sm: 'w-7 h-7 rounded-lg text-[11px]',
  md: 'w-9 h-9 rounded-xl text-[13px]',
  lg: 'w-14 h-14 rounded-2xl text-lg',
}

const variants = {
  primary: 'bg-(--color-primary-soft) text-(--color-primary)',
  success: 'bg-(--color-success-soft) text-(--color-success)',
  warning: 'bg-(--color-warning-soft) text-(--color-warning)',
}

export function Avatar({ name, size = 'md', variant = 'primary' }: AvatarProps) {
  return (
    <div className={[
      'flex items-center justify-center font-bold shrink-0',
      sizes[size],
      variants[variant],
    ].join(' ')}>
      {initialsOf(name)}
    </div>
  )
}
