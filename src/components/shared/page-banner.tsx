'use client'

import { motion } from 'motion/react'
import { Callout } from '@/components/shared/callout'
import type { CalloutTone } from '@/components/shared/callout'
import type { LineIconProps } from '@/components/icons'
import { foldAway, unfold, useShouldReduceMotion } from '@/lib/motion'

interface PageBannerProps {
  tone: CalloutTone
  title: string
  icon: React.ComponentType<LineIconProps>
  action: React.ReactNode
  onDismiss: () => void
  children: React.ReactNode
}

export function PageBanner({
  tone,
  title,
  icon,
  action,
  onDismiss,
  children,
}: PageBannerProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.div
      {...(shouldReduceMotion ? {} : { ...unfold, ...foldAway })}
      className="relative z-10 overflow-clip lg:in-[main:has([data-page-stage])]:mx-12 lg:in-[main:has([data-profile-page])]:max-w-[1156px]"
    >
      <div className="pt-4 lg:pt-6">
        <Callout
          tone={tone}
          title={title}
          kicker={null}
          icon={icon}
          action={action}
          onDismiss={onDismiss}
        >
          {children}
        </Callout>
      </div>
    </motion.div>
  )
}
