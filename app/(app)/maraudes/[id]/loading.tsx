import { SkeletonList } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <>
      <div className="h-5 w-40 rounded bg-(--color-surface-alt) animate-pulse mb-6" />
      <div className="h-32 rounded-2xl bg-(--color-surface-alt) animate-pulse mb-6" />
      <SkeletonList count={3} itemClassName="h-24" />
    </>
  )
}
