import { SkeletonList } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <>
      <div className="h-9 w-40 rounded-lg bg-(--color-surface-alt) animate-pulse mb-6" />
      <div className="h-11 rounded-xl bg-(--color-surface-alt) animate-pulse mb-6" />
      <SkeletonList count={5} itemClassName="h-20" />
    </>
  )
}
