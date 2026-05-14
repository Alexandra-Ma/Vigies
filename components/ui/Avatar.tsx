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
  primary: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  success: 'bg-[var(--color-success-soft)] text-[var(--color-success)]',
  warning: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]',
}

export function initiales(name: string): string {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export function Avatar({ name, size = 'md', variant = 'primary' }: AvatarProps) {
  return (
    <div className={[
      'flex items-center justify-center font-bold shrink-0',
      sizes[size],
      variants[variant],
    ].join(' ')}>
      {initiales(name)}
    </div>
  )
}
