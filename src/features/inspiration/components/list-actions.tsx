'use client'

import { CopyIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'

export interface ListActionsState {
  isStarting: boolean
  onStart: () => void
}

interface ListActionsProps {
  actions: ListActionsState
}

export function ListActions({
  actions: { isStarting, onStart },
}: ListActionsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:gap-3">
      <Button isLoading={isStarting} onClick={onStart}>
        <CopyIcon />
        {t('inspiration.list.start')}
      </Button>
    </div>
  )
}
