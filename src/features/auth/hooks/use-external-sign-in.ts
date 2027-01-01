'use client'

import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { prepareExternalSignIn } from '@/features/auth/external-sign-in'
import type { ExternalAttempt } from '@/features/auth/external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { navigateWithFullReload, stopNavigation } from '@/lib/full-page-navigation'
import { holdAtLeast } from '@/lib/hold-at-least'
import { useLocale } from '@/lib/i18n/use-locale'

const MIN_DEPARTURE_MS = 1200
const NO_MINIMUM_MS = 0

interface ExternalSignIn {
  leavingFor: ExternalProvider | null
  continueWithProvider: (offeredProvider: OfferedProvider) => void
  cancel: () => void
}

export function useExternalSignIn(options: ExternalAttempt): ExternalSignIn {
  const locale = useLocale()
  const { mutate, reset, variables, isPending, isSuccess } = useMutation({
    mutationFn: async (offeredProvider: OfferedProvider) =>
      holdAtLeast(
        prepareExternalSignIn({ ...offeredProvider, ...options, locale }),
        options.linkingUserId === null ? MIN_DEPARTURE_MS : NO_MINIMUM_MS,
      ),
  })

  useEffect(() => {
    window.addEventListener('pageshow', reset)
    return () => {
      window.removeEventListener('pageshow', reset)
    }
  }, [reset])

  return {
    leavingFor: isPending || isSuccess ? variables.provider : null,
    continueWithProvider: (offeredProvider) => {
      mutate(offeredProvider, { onSuccess: navigateWithFullReload })
    },
    cancel: () => {
      stopNavigation()
      reset()
    },
  }
}
