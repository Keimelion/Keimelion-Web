'use client'

import { FilterPill, FilterPillRow } from '@/components/shared/filter-bar'

export interface GiftFilterOption {
  filter: string
  label: string
  colorClassName: string
}

interface GiftFilterPillsProps {
  label: string
  options: readonly GiftFilterOption[]
  filter: string
  isCompact: boolean
  onFilterChange: (filter: string) => void
}

export function GiftFilterPills({
  label,
  options,
  filter,
  isCompact,
  onFilterChange,
}: GiftFilterPillsProps): React.JSX.Element {
  return (
    <FilterPillRow label={label} selectionKey={filter}>
      {options.map((option) => (
        <FilterPill
          key={option.filter}
          isSelected={option.filter === filter}
          colorClassName={option.colorClassName}
          className={isCompact ? 'h-11 px-3.5' : undefined}
          onClick={() => {
            onFilterChange(option.filter)
          }}
        >
          {option.label}
        </FilterPill>
      ))}
    </FilterPillRow>
  )
}
