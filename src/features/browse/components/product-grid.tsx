import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_CARD_KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const

const PRODUCT_GRID_CLASS_NAME = 'grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4'

interface ProductGridProps {
  label: string
  children: React.ReactNode
}

export function ProductGrid({ label, children }: ProductGridProps): React.JSX.Element {
  return (
    <ul aria-label={label} className={PRODUCT_GRID_CLASS_NAME}>
      {children}
    </ul>
  )
}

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
        <div key={cardKey} className="flex flex-col gap-2 rounded-card bg-raised p-2">
          <Skeleton className="h-[130px] w-full rounded-thumb" />
          <Skeleton className="mx-1.5 h-3 w-4/5" />
          <Skeleton className="mx-1.5 mb-1.5 h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  )
}
