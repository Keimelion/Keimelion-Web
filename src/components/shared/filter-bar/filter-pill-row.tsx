'use client'

import { useRevealSelected } from '@/lib/use-reveal-selected'
import { useScrollEdgeFade } from '@/lib/use-scroll-edge-fade'

interface FilterPillRowProps {
  label: string
  selectionKey: string
  isNavigation?: boolean
  children: React.ReactNode
}

export function FilterPillRow({
  label,
  selectionKey,
  isNavigation = false,
  children,
}: FilterPillRowProps): React.JSX.Element {
  const scrollerRef = useRevealSelected<HTMLDivElement>(selectionKey)
  useScrollEdgeFade(scrollerRef)
  return (
    <div
      ref={scrollerRef}
      role={isNavigation ? 'navigation' : 'group'}
      aria-label={label}
      className="flex min-w-0 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none] lg:scroll-edge-fade lg:scroll-px-5"
    >
      <div className="flex shrink-0 gap-2">{children}</div>
    </div>
  )
}
