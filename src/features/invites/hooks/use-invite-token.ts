'use client'

import { useEffect, useState } from 'react'
import { takeUrlFragment } from '@/features/auth/take-url-fragment'
import { parseInviteToken, parseStoredInviteToken } from '@/features/invites/invites.input-schemas'

const PENDING_INVITE_TOKEN_KEY = 'keimelion_pending_invite_token'

interface InviteToken {
  token: string | null
  isRead: boolean
}

export function useInviteToken(): InviteToken {
  const [inviteToken, setInviteToken] = useState<InviteToken>({ token: null, isRead: false })

  useEffect(() => {
    const token = parseInviteToken(takeUrlFragment()) ?? readPendingInviteToken()
    if (token !== null) sessionStorage.setItem(PENDING_INVITE_TOKEN_KEY, token)
    setInviteToken({ token, isRead: true })
  }, [])

  return inviteToken
}

export function forgetPendingInviteToken(): void {
  sessionStorage.removeItem(PENDING_INVITE_TOKEN_KEY)
}

function readPendingInviteToken(): string | null {
  return parseStoredInviteToken(sessionStorage.getItem(PENDING_INVITE_TOKEN_KEY))
}
