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
  titleId?: string
}

export function EmptyState({
  title,
  description,
  action,
  art = <SadGift />,
  kicker,
  titleId,
}: EmptyStateProps): React.JSX.Element {
  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full min-w-0 flex-col items-center gap-3 rounded-[28px] border-2 border-dashed border-rule-strong/50 px-5 py-8 text-center lg:py-14"
    >
      <motion.span aria-hidden="true" className="mb-2 inline-flex" {...bob}>
        {art}
      </motion.span>
      {kicker === undefined ? null : (
        <p className="font-hand text-2xl leading-6 font-semibold text-hand">{kicker}</p>
      )}
      <h2 id={titleId} className="text-title text-balance">
        {title}
      </h2>
      <p className="max-w-sm text-body text-muted-foreground">{description}</p>
      {action}
    </section>
  )
}
