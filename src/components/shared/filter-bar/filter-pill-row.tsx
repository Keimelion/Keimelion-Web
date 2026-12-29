'use client'

import { useRevealSelected } from '@/lib/use-reveal-selected'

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
  return (
    <div
      ref={scrollerRef}
      role={isNavigation ? 'navigation' : 'group'}
      aria-label={label}
      className="flex min-w-0 gap-2 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none]"
    >
      {children}
    </div>
  )
}
