import { SkeletonList } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <>
      <div className="h-9 w-48 rounded-lg bg-(--color-surface-alt) animate-pulse mb-6" />
      <SkeletonList count={4} itemClassName="h-24" />
    </>
  )
}
