import { SkeletonList } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <>
      <div className="h-8 w-56 rounded-lg bg-(--color-surface-alt) animate-pulse mb-4" />
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-xl bg-(--color-surface-alt) animate-pulse" />)}
      </div>
      <SkeletonList count={4} itemClassName="h-16" />
    </>
  )
}
