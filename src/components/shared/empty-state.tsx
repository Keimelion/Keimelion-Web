'use client'

import { motion } from 'motion/react'
import { bob } from '@/lib/motion'
import { SadGift } from './sad-gift'

interface EmptyStateProps {
  title: string
  description: string
  action: React.ReactNode
  art?: React.ReactNode
  kicker?: string
}

export function EmptyState({
  title,
  description,
  action,
  art = <SadGift />,
  kicker,
}: EmptyStateProps): React.JSX.Element {
  return (
    <section className="flex min-w-0 flex-col items-center gap-3 px-6 py-10 text-center">
      <motion.span aria-hidden="true" className="mb-2 inline-flex" {...bob}>
        {art}
      </motion.span>
      {kicker === undefined ? null : (
        <p className="font-hand text-2xl leading-6 font-semibold text-hand">{kicker}</p>
      )}
      <h2 className="text-title text-balance">{title}</h2>
      <p className="max-w-sm text-body text-muted-foreground">{description}</p>
      {action}
    </section>
  )
}
