'use client'

import { useSearchParams } from 'next/navigation'
import { AppPaths, SET_PASSWORD_PARAM } from '@/lib/app-paths'

interface ProfileRequest {
  isPasswordRequested: boolean
  clearRequest: () => void
}

export function useProfileRequest(): ProfileRequest {
  const searchParams = useSearchParams()
  return { isPasswordRequested: searchParams.has(SET_PASSWORD_PARAM), clearRequest }
}

function clearRequest(): void {
  const { search, hash } = window.location
  if (search === '' && hash === '') return
  window.history.replaceState(null, '', AppPaths.PROFILE)
}
