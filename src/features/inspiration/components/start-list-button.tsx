'use client'

import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export interface StartListAction {
  isStarting: boolean
  onStart: () => void
}

interface StartListButtonProps {
  action: StartListAction
  className?: string | undefined
}

export function StartListButton({
  action: { isStarting, onStart },
  className,
}: StartListButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      className={cn('min-h-14 w-full px-4.5 text-base', className)}
      isLoading={isStarting}
      onClick={onStart}
    >
      {t('inspiration.list.start')}
    </Button>
  )
}
