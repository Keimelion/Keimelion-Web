'use client'

import { StartListButton } from '@/features/inspiration/components/start-list-button'
import type { StartListAction } from '@/features/inspiration/components/start-list-button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface MobileStartBarProps {
  isSignedIn: boolean
  action: StartListAction
}

export function MobileStartBar({ isSignedIn, action }: MobileStartBarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div
      role="region"
      aria-label={t('inspiration.list.actions_label')}
      className={cn(
        'pointer-events-none sticky z-20 -mx-4 bg-linear-to-b from-transparent to-surface to-35% px-4 pt-3 pb-4 min-[761px]:hidden',
        isSignedIn ? 'bottom-bottom-bar' : 'bottom-0',
      )}
    >
      <StartListButton action={action} className="pointer-events-auto" />
    </div>
  )
}
