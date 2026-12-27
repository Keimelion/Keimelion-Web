import { Skeleton } from '@/components/ui/skeleton'
import { PRODUCT_GRID_CLASS_NAME } from './product-grid'

const SKELETON_CARD_KEYS = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
] as const

interface ProductGridSkeletonProps {
  loadingLabel: string
  cardCount: number
}

export function ProductGridSkeleton({
  loadingLabel,
  cardCount,
}: ProductGridSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className={PRODUCT_GRID_CLASS_NAME}>
      <span className="sr-only">{loadingLabel}</span>
      {SKELETON_CARD_KEYS.slice(0, cardCount).map((cardKey) => (
        <div key={cardKey} className="flex flex-col rounded-[24px] bg-raised p-2 shadow-card">
          <Skeleton className="h-[138px] w-full rounded-[17px] lg:h-[210px]" />
          <div className="flex flex-col gap-2.5 px-2 pt-3.5 pb-2">
            <div className="flex min-h-9 flex-col gap-2 lg:min-h-[42px]">
              <Skeleton className="h-3.5 w-[88%]" />
              <Skeleton className="h-3.5 w-[56%]" />
            </div>
            <div className="flex h-[46px] items-center justify-between">
              <Skeleton className="h-5 w-[82px]" />
              <Skeleton className="size-[46px] rounded-pill" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
