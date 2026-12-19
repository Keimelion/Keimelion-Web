'use client'

import { useEffect, useState } from 'react'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { parseInviteToken } from '@/features/collaboration/collaboration.input-schemas'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { hasLinkToken, takeUrlFragment } from '@/lib/url-fragment'

interface InviteToken {
  token: string | null
  isRead: boolean
}

export function useInviteToken(): InviteToken {
  const [inviteToken, setInviteToken] = useState<InviteToken>({ token: null, isRead: false })

  useEffect(() => {
    const viewerId = getStoredUser()?.id ?? null
    const urlFragment = takeUrlFragment()
    if (!hasLinkToken(urlFragment)) {
      setInviteToken({ token: readPendingInviteToken(viewerId), isRead: true })
      return
    }
    const token = parseInviteToken(urlFragment)
    if (token !== null) savePendingInviteToken(token, viewerId)
    setInviteToken({ token, isRead: true })
  }, [])

  return inviteToken
}
