'use client'

import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import { prepareExternalSignIn } from '@/features/auth/external-sign-in'
import type { ExternalSignInOptions } from '@/features/auth/external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { navigateWithFullReload } from '@/lib/full-page-navigation'
import { useLocale } from '@/lib/i18n/use-locale'

interface ExternalSignIn {
  isLeaving: boolean
  continueWithProvider: () => void
}

export function useExternalSignIn(
  offeredProvider: OfferedProvider,
  options: ExternalSignInOptions,
): ExternalSignIn {
  const locale = useLocale()
  const { mutate, reset, isPending, isSuccess } = useMutation({
    mutationFn: async () => prepareExternalSignIn({ ...offeredProvider, ...options, locale }),
    onSuccess: navigateWithFullReload,
  })

  useEffect(() => {
    window.addEventListener('pageshow', reset)
    return () => {
      window.removeEventListener('pageshow', reset)
    }
  }, [reset])

  return {
    isLeaving: isPending || isSuccess,
    continueWithProvider: () => {
      mutate()
    },
  }
}
