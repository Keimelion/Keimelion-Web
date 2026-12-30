'use client'

import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { OauthClient } from '@/features/auth/oauth-clients'
import { prepareOauthSignIn } from '@/features/auth/oauth-sign-in'
import { navigateWithFullReload } from '@/lib/full-page-navigation'
import { useLocale } from '@/lib/i18n/use-locale'

interface OauthSignIn {
  isLeaving: boolean
  continueWithProvider: () => void
}

export function useOauthSignIn(client: OauthClient, returnPath: string | null): OauthSignIn {
  const locale = useLocale()
  const { mutate, reset, isPending, isSuccess } = useMutation({
    mutationFn: async () => prepareOauthSignIn({ client, returnPath, locale }),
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
