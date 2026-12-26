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
    <Button className="w-full lg:w-auto" isLoading={isStarting} onClick={onStart}>
      <CopyIcon />
      {t('inspiration.list.start')}
    </Button>
  )
}
