'use client'

import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import { prepareGoogleSignIn } from '@/features/auth/google-sign-in'
import { navigateWithFullReload } from '@/lib/full-page-navigation'
import { useLocale } from '@/lib/i18n/use-locale'

interface GoogleSignIn {
  isLeaving: boolean
  continueWithGoogle: () => void
}

export function useGoogleSignIn(clientId: string, returnPath: string | null): GoogleSignIn {
  const locale = useLocale()
  const { mutate, reset, isPending, isSuccess } = useMutation({
    mutationFn: async () => prepareGoogleSignIn({ clientId, returnPath, locale }),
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
    continueWithGoogle: () => {
      mutate()
    },
  }
}
