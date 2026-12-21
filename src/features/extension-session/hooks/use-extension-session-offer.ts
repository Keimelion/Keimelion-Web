'use client'

import { useEffect, useRef } from 'react'
import { useSignedInUserId } from '@/features/auth/hooks/use-signed-in-user-id'
import {
  EXTENSION_ID,
  offerSessionToExtension,
} from '@/features/extension-session/extension-session'
import { markExtensionAbsentIfUnknown } from '@/lib/extension-presence'

export function useExtensionSessionOffer(): void {
  const signedInUserId = useSignedInUserId()
  const offeredUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (EXTENSION_ID === '') {
      markExtensionAbsentIfUnknown()
      return
    }
    if (signedInUserId === null) return
    if (offeredUserIdRef.current === signedInUserId) return
    offeredUserIdRef.current = signedInUserId
    void offerSessionToExtension(EXTENSION_ID)
  }, [signedInUserId])
}
