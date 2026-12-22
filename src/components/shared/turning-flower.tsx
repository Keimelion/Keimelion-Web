'use client'

import { motion } from 'motion/react'
import { FlowerShape } from '@/components/icons'
import { cn } from '@/lib/utils'

const FULL_TURN_DEGREES = 360
const FULL_TURN_S = 40

interface TurningFlowerProps {
  className: string
}

export function TurningFlower({ className }: TurningFlowerProps): React.JSX.Element {
  return (
    <motion.span
      aria-hidden="true"
      animate={{ rotate: FULL_TURN_DEGREES }}
      transition={{ duration: FULL_TURN_S, ease: 'linear', repeat: Infinity }}
      className={cn('flex', className)}
    >
      <FlowerShape className="size-full text-paper-rose dark:text-brand-deep" />
    </motion.span>
  )
}
