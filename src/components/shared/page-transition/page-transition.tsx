'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { pageIn } from '@/lib/motion'

const pageTransitionState = { hasShownFirstPage: false }
const SHOWN_AT_ONCE = { initial: false } as const

interface PageTransitionProps {
  children: React.ReactNode
}

export function PageTransition({ children }: PageTransitionProps): React.JSX.Element {
  const [isClientNavigation] = useState(() => pageTransitionState.hasShownFirstPage)
  useEffect(() => {
    pageTransitionState.hasShownFirstPage = true
  }, [])
  return (
    <motion.div
      className="flex min-w-0 flex-1 flex-col"
      {...(isClientNavigation ? pageIn : SHOWN_AT_ONCE)}
    >
      {children}
    </motion.div>
  )
}
