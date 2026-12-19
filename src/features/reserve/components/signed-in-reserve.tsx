'use client'

import Link from 'next/link'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { ReserveRootError } from '@/features/reserve/components/reserve-root-error'
import type { ReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import { ReserveErrorKinds } from '@/features/reserve/reserve-errors'
import type { ReserveError } from '@/features/reserve/reserve-errors'
import { buildPublicListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { buildLoginPath } from '@/lib/login-return-path'

interface SignedInReserveProps {
  listSlug: string
  isPending: boolean
  shouldReserveAtOnce: boolean
  onReserve: ReserveFlow['reserve']
}

export function SignedInReserve({
  listSlug,
  isPending,
  shouldReserveAtOnce,
  onReserve,
}: SignedInReserveProps): React.JSX.Element {
  const t = useTranslate()
  const [error, setError] = useState<ReserveError | null>(null)
  const hasReservedRef = useRef(false)
  const reserveAtOnce = useEffectEvent(() => {
    if (!shouldReserveAtOnce || hasReservedRef.current) return
    hasReservedRef.current = true
    onReserve(null, setError)
  })
  useEffect(() => {
    reserveAtOnce()
  }, [])
  return (
    <div className="flex flex-col gap-3.5">
      <SignedInReserveError error={error} listSlug={listSlug} />
      <Button
        className="w-full"
        isLoading={isPending}
        onClick={() => {
          setError(null)
          onReserve(null, setError)
        }}
      >
        {t('reserve.sheet.submit')}
      </Button>
    </div>
  )
}

interface SignedInReserveErrorProps {
  error: ReserveError | null
  listSlug: string
}

function SignedInReserveError({
  error,
  listSlug,
}: SignedInReserveErrorProps): React.JSX.Element | null {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  if (error === null || error.kind === ReserveErrorKinds.CONFLICT) return null
  if (error.kind === ReserveErrorKinds.ROOT)
    return <ReserveRootError message={t(error.messageId)} />
  return (
    <ReserveRootError
      message={translateRich('reserve.errors.session_expired', {
        login: (chunks) => (
          <Link
            href={buildLoginPath(buildPublicListPath(listSlug))}
            className={INLINE_LINK_CLASS_NAME}
          >
            {chunks}
          </Link>
        ),
      })}
    />
  )
}
