'use client'

import { useEffect, useState } from 'react'
import { parseInviteToken, parseStoredInviteToken } from '@/features/invites/invites.input-schemas'
import { readPendingInviteToken, savePendingInviteToken } from '@/lib/pending-invite'
import { takeUrlFragment } from '@/lib/url-fragment'

interface InviteToken {
  token: string | null
  isRead: boolean
}

export function useInviteToken(): InviteToken {
  const [inviteToken, setInviteToken] = useState<InviteToken>({ token: null, isRead: false })

  useEffect(() => {
    const token = resolveInviteToken(takeUrlFragment())
    if (token !== null) savePendingInviteToken(token)
    setInviteToken({ token, isRead: true })
  }, [])

  return inviteToken
}

function resolveInviteToken(urlFragment: string): string | null {
  if (urlFragment !== '') return parseInviteToken(urlFragment)
  return parseStoredInviteToken(readPendingInviteToken())
}
