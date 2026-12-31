'use client'

import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { prepareExternalSignIn } from '@/features/auth/external-sign-in'
import type { ExternalSignInOptions } from '@/features/auth/external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { navigateWithFullReload, stopNavigation } from '@/lib/full-page-navigation'
import { useLocale } from '@/lib/i18n/use-locale'

interface ExternalSignIn {
  leavingFor: ExternalProvider | null
  continueWithProvider: (offeredProvider: OfferedProvider) => void
  cancel: () => void
}

export function useExternalSignIn(options: ExternalSignInOptions): ExternalSignIn {
  const locale = useLocale()
  const { mutate, reset, variables, isPending, isSuccess } = useMutation({
    mutationFn: async (offeredProvider: OfferedProvider) =>
      prepareExternalSignIn({ ...offeredProvider, ...options, locale }),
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
