'use client'

import { AnimatePresence, motion, PresenceContext, useIsPresent } from 'motion/react'
import {
  MotionDurations,
  MotionEasings,
  pageIn,
  REARRANGE_TRANSITION,
  useShouldReduceMotion,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

const INSTANT = { duration: 0 }
const FADE_OUT = {
  opacity: 0,
  transition: { duration: MotionDurations.S, ease: MotionEasings.STANDARD },
}

interface SlidingGridProps<TItem extends { id: string }> {
  label: string
  items: readonly TItem[]
  renderItem: (item: TItem) => React.ReactNode
  className?: string | undefined
}

export function SlidingGrid<TItem extends { id: string }>({
  label,
  items,
  renderItem,
  className,
}: SlidingGridProps<TItem>): React.JSX.Element {
  const arrangement = items.map(({ id }) => id).join()
  return (
    <ul
      aria-label={label}
      inert={items.length === 0}
      className={cn('relative grid min-w-0', className)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <SlidingGridItem key={item.id} arrangement={arrangement}>
            {renderItem(item)}
          </SlidingGridItem>
        ))}
      </AnimatePresence>
    </ul>
  )
}

interface SlidingGridItemProps {
  arrangement: string
  ref?: React.Ref<HTMLLIElement>
  children: React.ReactNode
}

function SlidingGridItem({ arrangement, ref, children }: SlidingGridItemProps): React.JSX.Element {
  const isPresent = useIsPresent()
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.li
      ref={ref}
      layout="position"
      layoutDependency={arrangement}
      inert={!isPresent}
      {...pageIn}
      transition={REARRANGE_TRANSITION}
      exit={FADE_OUT}
      {...(shouldReduceMotion
        ? { transition: INSTANT, exit: { opacity: 0, transition: INSTANT } }
        : {})}
      className="grid min-w-0"
    >
      <PresenceContext.Provider value={null}>{children}</PresenceContext.Provider>
    </motion.li>
  )
}
