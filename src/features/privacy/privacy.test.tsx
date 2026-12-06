import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import type {
  ListsListQueryInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MyList } from '@/features/lists/my-lists'
import { AppPaths } from '@/lib/app-paths'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { isConfirmWordTyped, summariseAccountDeletionLists } from './account-deletion'
import { DeleteAccountCard } from './components/delete-account'
import { DownloadDataCard } from './components/download-data'
import { PrivacyCardLayouts } from './privacy-card-layouts'

const fullPageNavigation = vi.hoisted(() => ({ navigateWithFullReload: vi.fn() }))
const notify = vi.hoisted(() => ({ notifySuccess: vi.fn(), notifyError: vi.fn() }))
const fileSaver = vi.hoisted(() => ({ saveFile: vi.fn() }))
const session = vi.hoisted(() => ({ clearSession: vi.fn() }))
const usersApi = vi.hoisted(() => ({
  exportMyDataArchive: vi.fn<() => Promise<Blob>>(),
  deleteMyAccount: vi.fn<() => Promise<void>>(),
  fetchMyReservations:
    vi.fn<
      (query: UsersListReservationsQueryInput) => Promise<UsersListReservationsResponseParsed>
    >(),
}))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<(query: ListsListQueryInput) => Promise<ListsListResponseParsed>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))

vi.mock('@/lib/full-page-navigation', () => fullPageNavigation)
vi.mock('@/lib/notify', () => notify)
vi.mock('@/lib/save-file', () => fileSaver)
vi.mock('@/data-access/_shared/auth-storage', () => session)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)

const LEA_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const AXEL_ID = '1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d'
const KIM_ID = '9a8b7c6d-5e4f-4a3b-2c1d-0e9f8a7b6c5d'
const WEDDING_LIST_ID = '0d7e8f9a-1b2c-4d3e-8f4a-5b6c7d8e9f01'
const BIRTHDAY_LIST_ID = '2a3b4c5d-6e7f-4809-9a1b-2c3d4e5f6071'
const KIM_LIST_ID = '3b4c5d6e-7f80-4912-8b3c-4d5e6f708192'
const CREATED_AT = new Date('2026-06-01T00:00:00.000Z')
const EXPORT_FILENAME = 'keimelion-export.zip'

function member(id: string, username: string): NonNullable<MyList['owner']> {
  return { id, email: `${username.toLowerCase()}@example.com`, username, avatar: null }
}

function buildList(overrides: Partial<MyList>): MyList {
  return {
    id: WEDDING_LIST_ID,
    title: "Léa & Axel's wedding",
    slug: 'lea-axel-wedding',
    description: null,
    listStatus: 'active',
    visibility: 'private',
    occasionTypeId: null,
    eventDate: null,
    owner: member(LEA_ID, 'Léa'),
    collaborators: [],
    tags: [],
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ...overrides,
  }
}

const WEDDING_LIST = buildList({
  collaborators: [
    {
      inviteId: null,
      user: member(AXEL_ID, 'Axel'),
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
    {
      inviteId: null,
      user: member(KIM_ID, 'Kim'),
      invitedEmail: null,
      status: 'accepted',
      role: 'viewer',
      expiresAt: null,
    },
    {
      inviteId: KIM_LIST_ID,
      user: null,
      invitedEmail: 'sam@example.com',
      status: 'pending',
      role: 'editor',
      expiresAt: null,
    },
    {
      inviteId: null,
      user: member(LEA_ID, 'Léa'),
      invitedEmail: null,
      status: 'accepted',
      role: 'owner',
      expiresAt: null,
    },
  ],
})
const BIRTHDAY_LIST = buildList({ id: BIRTHDAY_LIST_ID, title: 'Ben turns 6' })
const KIM_LIST = buildList({ id: KIM_LIST_ID, title: "Kim's 40th", owner: member(KIM_ID, 'Kim') })
const DELETED_LIST = buildList({ id: KIM_ID, title: 'Old list', listStatus: 'deleted' })

function listsPage(items: MyList[], total: number): ListsListResponseParsed {
  return { items, pagination: { page: 1, limit: 100, total, totalPages: 1 } }
}

function reservationsPage(total: number): UsersListReservationsResponseParsed {
  return { items: [], pagination: { page: 1, limit: 1, total, totalPages: total } }
}

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

beforeEach(() => {
  mockDesktopViewport(true)
  listsApi.fetchLists.mockResolvedValue(listsPage([WEDDING_LIST, BIRTHDAY_LIST, KIM_LIST], 3))
  usersApi.fetchMyReservations.mockResolvedValue(reservationsPage(3))
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([])
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('isConfirmWordTyped', () => {
  it('accepts the word in any case, surrounded by spaces', () => {
    expect(isConfirmWordTyped('  delete ', 'DELETE', 'en')).toBe(true)
    expect(isConfirmWordTyped('Supprimer', 'SUPPRIMER', 'fr')).toBe(true)
  })

  it('rejects a partial or a different word', () => {
    expect(isConfirmWordTyped('DELE', 'DELETE', 'en')).toBe(false)
    expect(isConfirmWordTyped('DELETE', 'SUPPRIMER', 'fr')).toBe(false)
    expect(isConfirmWordTyped('', 'DELETE', 'en')).toBe(false)
  })
})

describe('summariseAccountDeletionLists', () => {
  it('splits owned and shared lists and counts the people who lose an owned list', () => {
    const summary = summariseAccountDeletionLists(
      listsPage([WEDDING_LIST, BIRTHDAY_LIST, KIM_LIST, DELETED_LIST], 4),
      LEA_ID,
    )

    expect(summary.ownedLists).toEqual([
      expect.objectContaining({ title: "Léa & Axel's wedding", memberCount: 2 }),
      expect.objectContaining({ title: 'Ben turns 6', memberCount: 0 }),
    ])
    expect(summary.sharedListTitles).toEqual(["Kim's 40th"])
    expect(summary.hasMoreLists).toBe(false)
  })

  it('flags lists beyond the first page', () => {
    expect(
      summariseAccountDeletionLists(listsPage([BIRTHDAY_LIST], 140), LEA_ID).hasMoreLists,
    ).toBe(true)
  })
})

describe('DownloadDataCard', () => {
  it('downloads the ZIP export and confirms it', async () => {
    const archive = new Blob(['zip'])
    usersApi.exportMyDataArchive.mockResolvedValue(archive)
    renderWithQueryClient(<DownloadDataCard layout={PrivacyCardLayouts.PAGE} />)

    expect(screen.getByText(/as a ZIP of spreadsheet files/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Get my data' }))

    await waitFor(() => {
      expect(fileSaver.saveFile).toHaveBeenCalledWith(archive, EXPORT_FILENAME)
    })
    expect(notify.notifySuccess).toHaveBeenCalledWith({ title: 'Your data is in your downloads' })
  })

  it('explains a rate-limited export', async () => {
    usersApi.exportMyDataArchive.mockRejectedValue(apiError(429, 'RATE_LIMIT_EXCEEDED'))
    renderWithQueryClient(<DownloadDataCard layout={PrivacyCardLayouts.TILE} />)

    await userEvent.click(screen.getByRole('button', { name: 'Get my data' }))

    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't prepare your data",
        description: 'Too many attempts. Wait a minute, then try again.',
      })
    })
    expect(fileSaver.saveFile).not.toHaveBeenCalled()
  })
})

describe('DeleteAccountCard', () => {
  async function openDialog(): Promise<HTMLElement> {
    renderWithQueryClient(<DeleteAccountCard layout={PrivacyCardLayouts.PAGE} userId={LEA_ID} />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete my account…' }))
    return screen.findByRole('dialog', { name: /Here's what will be deleted/ })
  }

  async function goToConfirmation(): Promise<HTMLElement> {
    const dialog = await openDialog()
    const continueButton = within(dialog).getByRole('button', { name: 'Continue' })
    await waitFor(() => {
      expect(continueButton).toBeEnabled()
    })
    await userEvent.click(continueButton)
    return screen.findByRole('dialog', { name: /Type DELETE to confirm/ })
  }

  it('names what goes: owned lists one by one, shared places and reservations', async () => {
    const dialog = await openDialog()

    expect(await within(dialog).findByText("Léa & Axel's wedding")).toBeInTheDocument()
    expect(within(dialog).getByText('Ben turns 6')).toBeInTheDocument()
    expect(within(dialog).getByText('shared · 2 people')).toBeInTheDocument()
    expect(within(dialog).getByText('just you')).toBeInTheDocument()
    expect(
      within(dialog).getByRole('heading', { name: '2 lists you own will be deleted for everyone' }),
    ).toBeInTheDocument()
    expect(within(dialog).getByText("Your place on 1 shared list (Kim's 40th)")).toBeInTheDocument()
    expect(
      await within(dialog).findByText('Your 3 reservations (the gifts become available again)'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText(/guests' reservations on them disappear/)).toBeInTheDocument()
  })

  it('closes on Keep my account without deleting anything', async () => {
    const dialog = await openDialog()

    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep my account' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(usersApi.deleteMyAccount).not.toHaveBeenCalled()
  })

  it('keeps Continue off and offers a retry when the lists fail to load', async () => {
    listsApi.fetchLists.mockRejectedValue(apiError(500, 'INTERNAL_ERROR'))
    const dialog = await openDialog()

    expect(
      await within(dialog).findByRole('heading', { name: "We couldn't load your lists" }),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Continue' })).toBeDisabled()
  })

  it('enables Delete everything only once the word is typed, then deletes and says goodbye', async () => {
    usersApi.deleteMyAccount.mockResolvedValue(undefined)
    const dialog = await goToConfirmation()
    const input = within(dialog).getByRole('textbox', { name: 'Type DELETE to confirm' })
    const findSubmit = (): HTMLElement =>
      within(dialog).getByRole('button', { name: 'Delete everything' })

    expect(findSubmit()).toBeDisabled()
    await userEvent.type(input, 'dele')
    expect(findSubmit()).toBeDisabled()
    await userEvent.type(input, 'te ')
    expect(findSubmit()).toBeEnabled()
    await userEvent.click(findSubmit())

    await waitFor(() => {
      expect(fullPageNavigation.navigateWithFullReload).toHaveBeenCalledWith(AppPaths.GOODBYE)
    })
    expect(usersApi.deleteMyAccount).toHaveBeenCalledTimes(1)
    expect(session.clearSession).toHaveBeenCalled()
  })

  it('offers to download the data before deleting', async () => {
    const dialog = await goToConfirmation()

    expect(within(dialog).getByRole('button', { name: 'Download my data' })).toBeInTheDocument()
  })

  it('shows the error and keeps the session when the deletion fails', async () => {
    usersApi.deleteMyAccount.mockRejectedValue(apiError(0, 'NETWORK_ERROR'))
    const dialog = await goToConfirmation()

    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Type DELETE to confirm' }),
      'DELETE{Enter}',
    )

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "Your account was not deleted. We can't reach Keimêlion right now.",
    )
    expect(session.clearSession).not.toHaveBeenCalled()
    expect(fullPageNavigation.navigateWithFullReload).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
