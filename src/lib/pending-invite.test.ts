import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  forgetPendingInviteToken,
  handOverPendingInvite,
  hasPendingInvite,
  readInvitedEmailFor,
  readPendingInviteToken,
  rememberInvitedEmail,
  savePendingInviteToken,
} from './pending-invite'

const INVITE_TOKEN = 'b'.repeat(64)
const PENDING_INVITE_KEY = 'keimelion_pending_invite'
const INVITED_EMAIL = 'axel@example.com'
const HOUR_MS = 60 * 60 * 1000
const SAVED_AT = new Date('2026-11-30T10:00:00Z')

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(SAVED_AT)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('pending invite', () => {
  it('keeps the token for a day, then forgets it', () => {
    savePendingInviteToken(INVITE_TOKEN, null)

    vi.setSystemTime(SAVED_AT.getTime() + 23 * HOUR_MS)
    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
    expect(hasPendingInvite(null)).toBe(true)

    vi.setSystemTime(SAVED_AT.getTime() + 25 * HOUR_MS)
    expect(hasPendingInvite(null)).toBe(false)
    expect(localStorage.getItem(PENDING_INVITE_KEY)).toBeNull()
  })

  it.each([
    ['not JSON', 'not-json'],
    ['an empty token', JSON.stringify({ token: '', savedAt: SAVED_AT.getTime() })],
    ['no saved date', JSON.stringify({ token: INVITE_TOKEN })],
  ])('ignores and drops a stored value with %s', (_case, storedValue) => {
    localStorage.setItem(PENDING_INVITE_KEY, storedValue)

    expect(hasPendingInvite(null)).toBe(false)
    expect(localStorage.getItem(PENDING_INVITE_KEY)).toBeNull()
  })

  it('shows a token saved by an account only to that account, and a guest token to anyone', () => {
    savePendingInviteToken(INVITE_TOKEN, 'owner-id')
    expect(readPendingInviteToken('owner-id')).toBe(INVITE_TOKEN)
    expect(readPendingInviteToken('another-id')).toBeNull()
    expect(readPendingInviteToken(null)).toBeNull()

    savePendingInviteToken(INVITE_TOKEN, null)
    expect(readPendingInviteToken('another-id')).toBe(INVITE_TOKEN)
  })

  it('keeps the invited email in storage with the token, for the invite return path only', () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    rememberInvitedEmail(INVITED_EMAIL)

    expect(readInvitedEmailFor('/invites/accept')).toBe(INVITED_EMAIL)
    expect(readInvitedEmailFor('/lists')).toBe('')

    forgetPendingInviteToken()
    expect(readInvitedEmailFor('/invites/accept')).toBe('')
  })

  it('reads a token stored before the invited email was kept', () => {
    localStorage.setItem(
      PENDING_INVITE_KEY,
      JSON.stringify({ token: INVITE_TOKEN, ownerId: null, savedAt: SAVED_AT.getTime() }),
    )

    expect(readPendingInviteToken(null)).toBe(INVITE_TOKEN)
    expect(readInvitedEmailFor('/invites/accept')).toBe('')
  })

  it('hands a token saved by an account over to whoever logs in next', () => {
    savePendingInviteToken(INVITE_TOKEN, 'owner-id')
    handOverPendingInvite(INVITED_EMAIL)

    expect(readPendingInviteToken('another-id')).toBe(INVITE_TOKEN)
    expect(readInvitedEmailFor('/invites/accept')).toBe(INVITED_EMAIL)
  })

  it('forgets the token on demand', () => {
    savePendingInviteToken(INVITE_TOKEN, null)
    forgetPendingInviteToken()

    expect(readPendingInviteToken(null)).toBeNull()
  })
})
