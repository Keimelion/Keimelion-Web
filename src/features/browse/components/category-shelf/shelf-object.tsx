'use client'

import type { CategoryLook } from '@/features/browse/category-look'
import { cn } from '@/lib/utils'

export const SHELF_COLUMN_CLASS_NAME =
  'flex min-w-[104px] flex-1 flex-col items-center gap-[7px] lg:min-w-[108px] lg:gap-3'

interface ShelfObjectProps {
  name: string
  look: CategoryLook
  isSelected: boolean
  onSelect: () => void
}

export function ShelfObject({
  name,
  look,
  isSelected,
  onSelect,
}: ShelfObjectProps): React.JSX.Element {
  const CategoryObject = look.object
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        SHELF_COLUMN_CLASS_NAME,
        'shelf-object cursor-pointer rounded-xl outline-none focus-ring',
      )}
    >
      <span aria-hidden="true" className="shelf-hop">
        <CategoryObject className="object-sticker size-[78px] lg:size-[110px]" />
      </span>
      <span
        className={cn(
          'flex h-9 max-w-[calc(100%-8px)] min-w-[72px] items-center justify-center rounded-md px-1 text-center text-[13px] leading-[14px] text-balance text-object-ink transition-colors duration-300 lg:h-[38px] lg:min-w-20 lg:text-sm lg:leading-4',
          isSelected
            ? cn(
                'font-extrabold shadow-[0_0_0_3px_var(--object-ink),0_0_0_5px_var(--object-cream)]',
                look.colorClassName,
              )
            : 'bg-shelf-label font-bold shadow-[0_3px_0_color-mix(in_srgb,var(--object-ink)_28%,transparent)]',
        )}
      >
        {name}
      </span>
    </button>
  )
}
