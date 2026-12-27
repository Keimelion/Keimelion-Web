import { motion } from 'motion/react'
import type { TargetAndTransition } from 'motion/react'
import { useIsStill } from './still-context'

interface PlayOnceProps {
  taps: number
  animation: TargetAndTransition
  originY?: number
  children: React.ReactNode
}

export function PlayOnce({
  taps,
  animation,
  originY = 1,
  children,
}: PlayOnceProps): React.JSX.Element {
  const isStill = useIsStill()
  if (taps === 0 || isStill) return <g>{children}</g>
  return (
    <motion.g key={taps} animate={animation} style={{ originY }}>
      {children}
    </motion.g>
  )
}
