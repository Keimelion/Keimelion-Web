'use client'

import { ChipGroup, ChipGroupLayouts } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import { Skeleton } from '@/components/ui/skeleton'
import type { FilterChoice } from '@/features/browse/browse'

const ALL_VALUE = ''

const SKELETON_CHIP_KEYS = ['first', 'second', 'third', 'fourth'] as const

interface FilterSectionProps {
  title: string
  allLabel: string
  loadingLabel: string
  choices: readonly FilterChoice[] | null
  selectedSlug: string | null
  onSelectedSlugChange: (slug: string | null) => void
}

export function FilterSection({
  title,
  allLabel,
  loadingLabel,
  choices,
  selectedSlug,
  onSelectedSlugChange,
}: FilterSectionProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2 lg:border-t lg:border-rule lg:pt-4">
      <h3 className="hidden font-mono text-label tracking-normal text-muted-foreground uppercase lg:block">
        {title}
      </h3>
      {choices === null ? (
        <FilterSkeleton loadingLabel={loadingLabel} />
      ) : (
        <ChipGroup
          selectionMode="single"
          layout={ChipGroupLayouts.SCROLL_BELOW_DESKTOP}
          label={title}
          options={[{ slug: ALL_VALUE, name: allLabel }, ...choices].map(toChipOption)}
          value={selectedSlug ?? ALL_VALUE}
          onValueChange={(value) => {
            onSelectedSlugChange(value === ALL_VALUE ? null : value)
          }}
        />
      )}
    </div>
  )
}

function toChipOption({ slug, name }: FilterChoice): ChipOption {
  return { value: slug, label: name, count: null, icon: null, swatchClassName: null }
}

interface FilterSkeletonProps {
  loadingLabel: string
}

function FilterSkeleton({ loadingLabel }: FilterSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex gap-2.5 overflow-hidden lg:flex-wrap">
      <span className="sr-only">{loadingLabel}</span>
      {SKELETON_CHIP_KEYS.map((chipKey) => (
        <Skeleton key={chipKey} className="h-[34px] w-20 shrink-0 rounded-pill" />
      ))}
    </div>
  )
}
