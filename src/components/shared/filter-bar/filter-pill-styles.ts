import { cn } from '@/lib/utils'

const FILTER_PILL_CLASS_NAME =
  'inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill px-[18px] text-[15px] font-bold whitespace-nowrap transition-[translate,background-color] duration-300 ease-spring outline-none hover:-translate-y-px focus-ring [&_svg]:size-4'

interface FilterPillStyle {
  isSelected: boolean
  colorClassName: string
  className: string | undefined
}

export function buildFilterPillClassName({
  isSelected,
  colorClassName,
  className,
}: FilterPillStyle): string {
  return cn(
    FILTER_PILL_CLASS_NAME,
    isSelected ? 'bg-inverse text-on-inverse' : cn('text-ink', colorClassName),
    className,
  )
}
