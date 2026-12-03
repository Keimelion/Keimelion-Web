'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ReserveRootError } from '@/features/reserve/components/reserve-root-error'
import type { ReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import { ReserveErrorKinds } from '@/features/reserve/reserve-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SignedInReserveProps {
  isPending: boolean
  onReserve: ReserveFlow['reserve']
}

export function SignedInReserve({ isPending, onReserve }: SignedInReserveProps): React.JSX.Element {
  const t = useTranslate()
  const [errorId, setErrorId] = useState<MessageId | null>(null)
  return (
    <div className="flex flex-col gap-3.5">
      <ReserveRootError message={errorId === null ? undefined : t(errorId)} />
      <Button
        className="w-full"
        isLoading={isPending}
        onClick={() => {
          setErrorId(null)
          onReserve(null, (error) => {
            if (error.kind !== ReserveErrorKinds.CONFLICT) setErrorId(error.messageId)
          })
        }}
      >
        {t('reserve.sheet.submit')}
      </Button>
    </div>
  )
}
