import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  CollaboratorsAcceptInviteResponseParsed,
  ListDetailParsed,
  ReceivedInviteSummaryParsed,
} from '@keimelion/sdk/schemas'
import { IntlProvider } from 'react-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { enMessages } from '@/lib/i18n/messages/en'
import { getTimeLeft, hasExpired } from '@/lib/i18n/use-format-time-ago'
import { AXEL_ID, buildEditorList, WEDDING_LIST_ID } from '@/test/list-fixtures'
import { MY_INVITES_COUNT_QUERY_KEY, MY_INVITES_LIST_QUERY_KEY } from './collaboration'
import type { MyInvitesPages } from './collaboration'
import {
  readResendWaitMinutes,
  resolveInviteResponseErrorId,
  resolveMemberActionErrorId,
  resolveResendErrorId,
} from './collaboration-errors'
import { useAcceptInviteById } from './hooks/use-accept-invite-by-id'
import { useDeclineInviteById } from './hooks/use-decline-invite-by-id'
import { useLeaveList } from './hooks/use-leave-list'
import { useRemoveEditor } from './hooks/use-remove-editor'
import { useRevokeInvite } from './hooks/use-revoke-invite'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const collaboratorsApi = vi.hoisted(() => ({
  revokeListInvite: vi.fn<(input: { listId: string; inviteId: string }) => Promise<void>>(),
  removeListEditor: vi.fn<(input: { listId: string; userId: string }) => Promise<void>>(),
  leaveList: vi.fn<(listId: string) => Promise<void>>(),
  acceptListInviteById:
    vi.fn<(inviteId: string) => Promise<CollaboratorsAcceptInviteResponseParsed>>(),
  declineListInviteById: vi.fn<(inviteId: string) => Promise<void>>(),
}))
const notify = vi.hoisted(() => ({
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
  notifyWarning: vi.fn(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/lib/notify', () => notify)

const INVITE_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const OTHER_INVITE_ID = '8b8b8b8b-8b8b-4b8b-8b8b-8b8b8b8b8b8b'
const LIST_TITLE = "Léa & Axel's wedding"
const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000

const PENDING_LIST: ListDetailParsed = buildEditorList({
  collaborators: [
    {
      inviteId: INVITE_ID,
      user: null,
      invitedEmail: 'camille@example.com',
      status: 'pending',
      role: 'editor',
      expiresAt: null,
    },
  ],
})

function buildInvite(id: string): ReceivedInviteSummaryParsed {
  return {
    id,
    list: { id: WEDDING_LIST_ID, title: LIST_TITLE, occasionTypeId: null },
    inviter: { id: AXEL_ID, username: 'Axel', avatar: null },
    invitedEmail: 'lea@example.com',
    role: 'editor',
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * DAY_MS),
  }
}

function buildInvitePages(ids: readonly string[]): MyInvitesPages {
  return {
    pages: [
      {
        items: ids.map(buildInvite),
        pagination: { page: 1, limit: 20, total: ids.length, totalPages: 1 },
      },
    ],
    pageParams: [1],
  }
}

function apiError(status: number, code: string, metadata: Record<string, unknown> = {}): ApiError {
  return new ApiError({ status, code, message: code, metadata })
}

function deferred(): {
  promise: Promise<void>
  resolve: () => void
  reject: (error: Error) => void
} {
  let resolve: () => void = () => undefined
  let reject: (error: Error) => void = () => undefined
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

function createWrapper(client: QueryClient): React.ComponentType<{ children: React.ReactNode }> {
  return function Wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
    return (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </IntlProvider>
    )
  }
}

function readCollaboratorIds(client: QueryClient): (string | null)[] {
  const list = client.getQueryData<ListDetailParsed>(buildListDetailQueryKey(WEDDING_LIST_ID))
  return (list?.collaborators ?? []).map(({ inviteId, user }) => inviteId ?? user?.id ?? null)
}

function readInviteIds(client: QueryClient): string[] {
  const data = client.getQueryData<MyInvitesPages>(MY_INVITES_LIST_QUERY_KEY)
  return (data?.pages ?? []).flatMap(({ items }) => items.map(({ id }) => id))
}

let client: QueryClient

beforeEach(() => {
  vi.clearAllMocks()
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  client.setQueryData(buildListDetailQueryKey(WEDDING_LIST_ID), PENDING_LIST)
})

describe('useRevokeInvite', () => {
  it('removes the pending invitation at once, then confirms', async () => {
    const request = deferred()
    collaboratorsApi.revokeListInvite.mockReturnValue(request.promise)
    const { result } = renderHook(() => useRevokeInvite(WEDDING_LIST_ID), {
      wrapper: createWrapper(client),
    })

    act(() => {
      result.current.mutate({ inviteId: INVITE_ID, email: 'camille@example.com' })
    })

    await waitFor(() => {
      expect(readCollaboratorIds(client)).toEqual([])
    })
    request.resolve()
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledWith({
        title: 'Invitation withdrawn',
        description: 'The link sent to camille@example.com no longer works.',
      })
    })
  })

  it('puts the invitation back and explains why when the request fails', async () => {
    collaboratorsApi.revokeListInvite.mockRejectedValue(
      apiError(HttpStatus.CONFLICT, ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED),
    )
    const { result } = renderHook(() => useRevokeInvite(WEDDING_LIST_ID), {
      wrapper: createWrapper(client),
    })

    act(() => {
      result.current.mutate({ inviteId: INVITE_ID, email: 'camille@example.com' })
    })

    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't withdraw the invitation",
        description: 'This invitation has already been accepted or declined.',
      })
    })
    expect(readCollaboratorIds(client)).toEqual([INVITE_ID])
  })
})

describe('useRemoveEditor', () => {
  beforeEach(() => {
    client.setQueryData(buildListDetailQueryKey(WEDDING_LIST_ID), buildEditorList())
  })

  it('removes the editor at once and refreshes the list and My lists', async () => {
    collaboratorsApi.removeListEditor.mockResolvedValue(undefined)
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    const { result } = renderHook(() => useRemoveEditor(WEDDING_LIST_ID), {
      wrapper: createWrapper(client),
    })

    act(() => {
      result.current.mutate({ userId: AXEL_ID, name: 'Axel' })
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(readCollaboratorIds(client)).toEqual([])
    expect(invalidate).toHaveBeenCalledWith({ queryKey: MY_LISTS_QUERY_KEY })
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: buildListDetailQueryKey(WEDDING_LIST_ID),
    })
  })

  it('rolls the editor back when the request fails', async () => {
    collaboratorsApi.removeListEditor.mockRejectedValue(apiError(0, ClientErrorCode.NETWORK_ERROR))
    const { result } = renderHook(() => useRemoveEditor(WEDDING_LIST_ID), {
      wrapper: createWrapper(client),
    })

    act(() => {
      result.current.mutate({ userId: AXEL_ID, name: 'Axel' })
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })
    expect(readCollaboratorIds(client)).toEqual([AXEL_ID])
    expect(notify.notifyError).toHaveBeenCalledWith({
      title: "We couldn't remove Axel",
      description: 'Check your connection, then try again.',
    })
  })
})

describe('useLeaveList', () => {
  it('leaves the list, says so and goes back to My lists', async () => {
    collaboratorsApi.leaveList.mockResolvedValue(undefined)
    const { result } = renderHook(() => useLeaveList(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate({ listId: WEDDING_LIST_ID, listTitle: LIST_TITLE })
    })

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(collaboratorsApi.leaveList).toHaveBeenCalledWith(WEDDING_LIST_ID)
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: `You left “${LIST_TITLE}”` })
  })

  it('stays on the list and explains why when leaving fails', async () => {
    collaboratorsApi.leaveList.mockRejectedValue(
      apiError(HttpStatus.FORBIDDEN, ErrorCode.COLLAB_OWNER_CANNOT_LEAVE),
    )
    const { result } = renderHook(() => useLeaveList(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate({ listId: WEDDING_LIST_ID, listTitle: LIST_TITLE })
    })

    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't take you off this list",
        description: "The owner can't leave their own list.",
      })
    })
    expect(router.replace).not.toHaveBeenCalled()
  })
})

describe('useAcceptInviteById', () => {
  it('opens the list it joined and refreshes the invitations', async () => {
    collaboratorsApi.acceptListInviteById.mockResolvedValue({
      invite: { listId: WEDDING_LIST_ID } as CollaboratorsAcceptInviteResponseParsed['invite'],
    })
    const invalidate = vi.spyOn(client, 'invalidateQueries')
    const { result } = renderHook(() => useAcceptInviteById(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate(buildInvite(INVITE_ID))
    })

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${WEDDING_LIST_ID}`)
    })
    expect(collaboratorsApi.acceptListInviteById).toHaveBeenCalledWith(INVITE_ID)
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: `You joined “${LIST_TITLE}”` })
    await waitFor(() => {
      expect(invalidate).toHaveBeenCalledWith({ queryKey: MY_LISTS_QUERY_KEY })
    })
  })

  it('explains an expired invitation without opening anything', async () => {
    collaboratorsApi.acceptListInviteById.mockRejectedValue(
      apiError(HttpStatus.GONE, ErrorCode.COLLAB_INVITE_EXPIRED),
    )
    const { result } = renderHook(() => useAcceptInviteById(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate(buildInvite(INVITE_ID))
    })

    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't accept the invitation",
        description: expect.stringContaining('This invitation has expired.') as string,
      })
    })
    expect(router.push).not.toHaveBeenCalled()
  })
})

describe('useDeclineInviteById', () => {
  beforeEach(() => {
    client.setQueryData(MY_INVITES_LIST_QUERY_KEY, buildInvitePages([INVITE_ID, OTHER_INVITE_ID]))
    client.setQueryData(MY_INVITES_COUNT_QUERY_KEY, 2)
  })

  it('removes the card and lowers the count at once', async () => {
    const request = deferred()
    collaboratorsApi.declineListInviteById.mockReturnValue(request.promise)
    const { result } = renderHook(() => useDeclineInviteById(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate(buildInvite(INVITE_ID))
    })

    await waitFor(() => {
      expect(readInviteIds(client)).toEqual([OTHER_INVITE_ID])
    })
    expect(client.getQueryData(MY_INVITES_COUNT_QUERY_KEY)).toBe(1)
    request.resolve()
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalledWith({
        title: `Invitation to “${LIST_TITLE}” declined`,
      })
    })
  })

  it('puts the card back when declining fails for a temporary reason', async () => {
    collaboratorsApi.declineListInviteById.mockRejectedValue(
      apiError(HttpStatus.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_ERROR),
    )
    const { result } = renderHook(() => useDeclineInviteById(), { wrapper: createWrapper(client) })

    act(() => {
      result.current.mutate(buildInvite(INVITE_ID))
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })
    expect(readInviteIds(client)).toEqual([INVITE_ID, OTHER_INVITE_ID])
    expect(client.getQueryData(MY_INVITES_COUNT_QUERY_KEY)).toBe(2)
  })
})

describe('collaboration error messages', () => {
  it.each([
    [ErrorCode.COLLAB_INVITE_NOT_FOUND, 'collaboration.errors.invite_not_found'],
    [ErrorCode.COLLAB_INVITE_EXPIRED, 'collaboration.errors.invite_expired'],
    [ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED, 'collaboration.errors.invite_already_resolved'],
    [ErrorCode.COLLAB_EMAIL_MISMATCH, 'collaboration.errors.email_mismatch'],
    [ErrorCode.COLLAB_ALREADY_MEMBER, 'collaboration.errors.already_editing'],
    [ErrorCode.EMAIL_NOT_VERIFIED, 'collaboration.errors.email_not_verified'],
    [ErrorCode.RATE_LIMIT_EXCEEDED, 'collaboration.errors.too_many_attempts'],
    [ClientErrorCode.TIMEOUT, 'collaboration.errors.connection'],
    [ErrorCode.INTERNAL_ERROR, 'collaboration.errors.unexpected'],
  ])('maps %s on an invitation answer', (code, messageId) => {
    expect(resolveInviteResponseErrorId(apiError(HttpStatus.BAD_REQUEST, code))).toBe(messageId)
  })

  it.each([
    [ErrorCode.COLLAB_SELF_INVITE, 'collaboration.errors.self_invite'],
    [ErrorCode.COLLAB_ALREADY_MEMBER, 'collaboration.errors.slot_taken'],
    [ErrorCode.COLLAB_INVITE_NOT_FOUND, 'collaboration.errors.invite_gone'],
    [ErrorCode.COLLAB_INVITE_ALREADY_RESOLVED, 'collaboration.errors.invite_already_resolved'],
    [ErrorCode.COLLAB_INVITE_RESEND_TOO_SOON, 'collaboration.errors.resend_too_soon'],
    [ErrorCode.COLLAB_MEMBER_NOT_FOUND, 'collaboration.errors.member_gone'],
    [ErrorCode.COLLAB_OWNER_CANNOT_LEAVE, 'collaboration.errors.owner_cannot_leave'],
    [ErrorCode.FORBIDDEN, 'collaboration.errors.owner_only'],
    [ErrorCode.NOT_FOUND, 'collaboration.errors.list_gone'],
    [ClientErrorCode.NETWORK_ERROR, 'collaboration.errors.connection'],
  ])('maps %s on a member action', (code, messageId) => {
    expect(resolveMemberActionErrorId(apiError(HttpStatus.BAD_REQUEST, code))).toBe(messageId)
  })

  it('explains a taken seat on a resend, then falls back to the member action messages', () => {
    expect(
      resolveResendErrorId(apiError(HttpStatus.CONFLICT, ErrorCode.COLLAB_ALREADY_MEMBER)),
    ).toBe('collaboration.errors.resend_slot_taken')
    expect(
      resolveResendErrorId(apiError(HttpStatus.NOT_FOUND, ErrorCode.COLLAB_INVITE_NOT_FOUND)),
    ).toBe('collaboration.errors.invite_gone')
  })

  it('falls back to the generic message for an error that is not from the API', () => {
    expect(resolveMemberActionErrorId(new Error('boom'))).toBe('collaboration.errors.unexpected')
    expect(resolveInviteResponseErrorId(new Error('boom'))).toBe('collaboration.errors.unexpected')
  })

  it('reads the resend cooldown in whole minutes, only from a resend 429', () => {
    const tooSoon = (metadata: Record<string, unknown>): ApiError =>
      apiError(HttpStatus.TOO_MANY_REQUESTS, ErrorCode.COLLAB_INVITE_RESEND_TOO_SOON, metadata)
    expect(readResendWaitMinutes(tooSoon({ retryAfterSeconds: 61 }))).toBe(2)
    expect(readResendWaitMinutes(tooSoon({ retryAfterSeconds: 900 }))).toBe(15)
    expect(readResendWaitMinutes(tooSoon({}))).toBeNull()
    expect(
      readResendWaitMinutes(apiError(HttpStatus.TOO_MANY_REQUESTS, ErrorCode.RATE_LIMIT_EXCEEDED)),
    ).toBeNull()
  })
})

describe('getTimeLeft', () => {
  it('rounds to the nearest unit left, then gives nothing under a minute', () => {
    const now = Date.now()
    expect(getTimeLeft(new Date(now + 6 * DAY_MS + 20 * HOUR_MS), now)).toEqual({
      value: 7,
      unit: 'day',
    })
    expect(getTimeLeft(new Date(now + DAY_MS + 23 * HOUR_MS), now)).toEqual({
      value: 2,
      unit: 'day',
    })
    expect(getTimeLeft(new Date(now + 5 * HOUR_MS), now)).toEqual({ value: 5, unit: 'hour' })
    expect(getTimeLeft(new Date(now + 30 * 1000), now)).toBeNull()
  })

  it('tells an expired date apart', () => {
    const now = Date.now()
    expect(hasExpired(new Date(now - HOUR_MS), now)).toBe(true)
    expect(hasExpired(new Date(now + HOUR_MS), now)).toBe(false)
  })
})
