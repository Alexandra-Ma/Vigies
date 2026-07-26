import { SkeletonList } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-52 rounded-lg bg-(--color-surface-alt) animate-pulse" />
      <SkeletonList count={3} itemClassName="h-24" />
    </div>
  )
}
