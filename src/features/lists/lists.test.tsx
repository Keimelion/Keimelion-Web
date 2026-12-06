import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { MAX_LIST_TITLE_LENGTH } from '@keimelion/sdk/schemas'
import type {
  ListsListQueryInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { renderWithQueryClient } from '@/test/test-utils'
import { MyLists } from './components/my-lists'
import { buildCopyTitle, resolveDuplicateListErrorId } from './duplicate-list'
import { parseCreatedListId } from './lists.input-schemas'
import { getListPeople, splitListsByOwnership } from './my-lists'
import type { MyList } from './my-lists'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<(query: ListsListQueryInput) => Promise<ListsListResponseParsed>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/lists',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)

const TODAY = new Date(2026, 10, 17, 9, 30)
const LEA_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const SAM_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const AXEL_ID = '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091'
const WEDDING_TYPE_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1'
const BIRTH_TYPE_ID = 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2'
const WEDDING_LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const BIRTH_LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const PARTY_LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const FLAP_STEP_MS = 1400
const FLAP_REMAINING_STEPS = ['birthday', 'other', 'wedding']
const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'
const CREATED_AT = new Date('2026-11-01T00:00:00.000Z')

const OCCASION_TYPES: OccasionTypesListResponseParsed = [
  { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  { id: BIRTH_TYPE_ID, slug: 'birth', label: 'Birth', emoji: null },
]

const LEA: UserDetailParsed = {
  id: LEA_ID,
  email: 'lea@example.com',
  username: 'Léa',
  firstName: null,
  lastName: null,
  authProvider: 'email',
  role: 'user',
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: CREATED_AT,
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: CREATED_AT,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
}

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
    occasionTypeId: WEDDING_TYPE_ID,
    eventDate: '2027-06-14',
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
      inviteId: SAM_ID,
      user: null,
      invitedEmail: 'pending@example.com',
      status: 'pending',
      role: 'editor',
      expiresAt: null,
    },
  ],
})
const BIRTH_LIST = buildList({
  id: BIRTH_LIST_ID,
  title: 'Baby Nour',
  occasionTypeId: BIRTH_TYPE_ID,
  eventDate: '2027-05-20',
  owner: member(SAM_ID, 'Sam'),
})
const UNDATED_LIST = buildList({
  id: PARTY_LIST_ID,
  title: 'Just because',
  occasionTypeId: null,
  eventDate: null,
})

function listsPage(items: MyList[], page = 1, totalPages = 1): ListsListResponseParsed {
  return { items, pagination: { page, limit: 20, total: items.length, totalPages } }
}

function card(title: string): HTMLElement {
  const item = screen.getByRole('link', { name: title }).closest('li')
  if (item === null) throw new Error(`No card for ${title}`)
  return item
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(TODAY)
  localStorage.clear()
  navigation.search = ''
  reducedMotionPreference.isReduced = false
  listsApi.fetchLists.mockResolvedValue(listsPage([WEDDING_LIST, BIRTH_LIST]))
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue(OCCASION_TYPES)
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('MyLists', () => {
  it('shows a loading skeleton while the lists load', () => {
    renderWithQueryClient(<MyLists />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading your lists')
  })

  it('puts my lists under Mine and the others under Shared with me, with love', async () => {
    renderWithQueryClient(<MyLists />)

    const mine = await screen.findByRole('region', { name: 'Mine' })
    const shared = screen.getByRole('region', { name: 'Shared with me' })
    expect(within(mine).getByRole('link', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
    expect(within(shared).getByRole('link', { name: 'Baby Nour' })).toBeInTheDocument()
    expect(within(shared).getByText('with love')).toBeInTheDocument()
    expect(listsApi.fetchLists).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      sort: 'createdAt:desc',
    })
  })

  it('shows the occasion, the date, the countdown and the people on a card', async () => {
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('region', { name: 'Mine' })
    const weddingCard = card("Léa & Axel's wedding")
    expect(weddingCard).toHaveTextContent('Wedding · June 14, 2027')
    expect(within(weddingCard).getByText('in 209 days')).toBeInTheDocument()
    const people = within(weddingCard).getByRole('list', { name: 'People on this list' })
    expect(within(people).getAllByRole('listitem')).toHaveLength(2)
    expect(people).toHaveTextContent('Léa')
    expect(people).toHaveTextContent('Axel')
  })

  it('gives a birth its due month instead of a count', async () => {
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('region', { name: 'Shared with me' })
    const birthCard = card('Baby Nour')
    expect(birthCard).toHaveTextContent('Birth · Due in May')
    expect(within(birthCard).getByText('due in May')).toBeInTheDocument()
  })

  it('shows no countdown on a list without a date', async () => {
    listsApi.fetchLists.mockResolvedValue(listsPage([UNDATED_LIST]))
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: 'Just because' })
    expect(card('Just because')).not.toHaveTextContent(/\bin \d+ (days|months)\b/)
    expect(screen.queryByRole('region', { name: 'Shared with me' })).not.toBeInTheDocument()
  })

  it('opens the list editor from a card', async () => {
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('link', { name: 'Baby Nour' })).toHaveAttribute(
      'href',
      `/lists/${BIRTH_LIST_ID}`,
    )
  })

  it('welcomes a first visit with the flap card and Create my first list', async () => {
    reducedMotionPreference.isReduced = true
    listsApi.fetchLists.mockResolvedValue(listsPage([]))
    renderWithQueryClient(<MyLists />)

    expect(
      await screen.findByRole('heading', { name: 'What are we celebrating?' }),
    ).toBeInTheDocument()
    expect(screen.getByText('welcome, Léa!')).toBeInTheDocument()
    expect(screen.getByText('a wedding?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create my first list' })).toHaveAttribute(
      'href',
      '/lists/new',
    )
  })

  it('flips the first-visit card through the occasions, once', async () => {
    vi.useRealTimers()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    listsApi.fetchLists.mockResolvedValue(listsPage([]))
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByText('a birth?')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(FLAP_STEP_MS)
    })
    expect(screen.getByText('a first home?')).toBeInTheDocument()
    FLAP_REMAINING_STEPS.forEach(() => {
      act(() => {
        vi.advanceTimersByTime(FLAP_STEP_MS)
      })
    })
    expect(screen.getByText('a wedding?')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(FLAP_STEP_MS)
    })
    expect(screen.getByText('a wedding?')).toBeInTheDocument()
  })

  it('offers the extension until it is dismissed, and remembers the dismissal', async () => {
    const user = userEvent.setup()
    const { unmount } = renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('link', { name: 'Get it' })).toHaveAttribute(
      'href',
      '/extension',
    )
    await user.click(screen.getByRole('button', { name: 'Hide the extension tile' }))
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
    })
    unmount()

    renderWithQueryClient(<MyLists />)
    await screen.findByRole('region', { name: 'Mine' })
    expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
  })

  it('says it is only the connection when the API cannot be reached, then retries', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists.mockRejectedValueOnce(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    renderWithQueryClient(<MyLists />)

    expect(
      await screen.findByRole('heading', { name: 'Your lists are hiding' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/it's only the connection/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('region', { name: 'Mine' })).toBeInTheDocument()
  })

  it('does not blame the connection when the server fails', async () => {
    listsApi.fetchLists.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByText(/try again in a moment/)).toBeInTheDocument()
  })

  it('loads the next page of lists on demand', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 2))
      .mockResolvedValueOnce(listsPage([BIRTH_LIST], 2, 2))
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

    expect(await screen.findByRole('link', { name: 'Baby Nour' })).toBeInTheDocument()
    expect(listsApi.fetchLists).toHaveBeenLastCalledWith({
      page: 2,
      limit: 20,
      sort: 'createdAt:desc',
    })
    expect(screen.queryByRole('button', { name: 'Show more lists' })).not.toBeInTheDocument()
  })

  it('keeps the loaded lists on screen when the next page fails', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 2))
      .mockRejectedValueOnce(
        new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
      )
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load more lists")
    expect(screen.getByRole('link', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Your lists are hiding' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show more lists' })).toBeInTheDocument()
  })

  it('shows a list only once when the pages shift between two fetches', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 2))
      .mockResolvedValueOnce(listsPage([WEDDING_LIST, BIRTH_LIST], 2, 2))
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

    await screen.findByRole('link', { name: 'Baby Nour' })
    expect(screen.getAllByRole('link', { name: "Léa & Axel's wedding" })).toHaveLength(1)
  })

  it('hides a list marked as deleted', async () => {
    listsApi.fetchLists.mockResolvedValue(
      listsPage([WEDDING_LIST, buildList({ ...BIRTH_LIST, listStatus: 'deleted' })]),
    )
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: "Léa & Axel's wedding" })
    expect(screen.queryByRole('link', { name: 'Baby Nour' })).not.toBeInTheDocument()
  })

  it('skips a first page of deleted lists instead of showing the first visit', async () => {
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([buildList({ ...BIRTH_LIST, listStatus: 'deleted' })], 1, 2))
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 2, 2))
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: "Léa & Axel's wedding" })
    expect(listsApi.fetchLists).toHaveBeenCalledTimes(2)
    expect(screen.queryByText('What are we celebrating?')).not.toBeInTheDocument()
  })

  it('offers a retry instead of the first visit when the page after deleted lists fails', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([buildList({ ...BIRTH_LIST, listStatus: 'deleted' })], 1, 2))
      .mockRejectedValueOnce(
        new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
      )
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 2, 2))
    renderWithQueryClient(<MyLists />)

    expect(
      await screen.findByRole('heading', { name: 'Your lists are hiding' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('What are we celebrating?')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
  })

  it('keeps loading when a new page only repeats lists already shown', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 3))
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 2, 3))
      .mockResolvedValueOnce(listsPage([BIRTH_LIST], 3, 3))
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

    await screen.findByRole('link', { name: 'Baby Nour' })
    expect(listsApi.fetchLists).toHaveBeenCalledTimes(3)
  })

  it('offers a retry when the occasions cannot be loaded', async () => {
    const user = userEvent.setup()
    occasionTypesApi.fetchOccasionTypes
      .mockRejectedValueOnce(
        new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
      )
      .mockResolvedValueOnce(OCCASION_TYPES)
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('region', { name: 'Mine' })).toBeInTheDocument()
    expect(card("Léa & Axel's wedding")).toHaveTextContent('Wedding · June 14, 2027')
  })

  it('keeps loading past a page of deleted lists after Show more', async () => {
    const user = userEvent.setup()
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 3))
      .mockResolvedValueOnce(
        listsPage([buildList({ ...UNDATED_LIST, listStatus: 'deleted' })], 2, 3),
      )
      .mockResolvedValueOnce(listsPage([BIRTH_LIST], 3, 3))
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

    await screen.findByRole('link', { name: 'Baby Nour' })
    expect(listsApi.fetchLists).toHaveBeenCalledTimes(3)
  })

  it('still shows the board when the browser blocks storage', async () => {
    const readStorage = localStorage.getItem.bind(localStorage)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) => {
      if (key === EXTENSION_TILE_DISMISSED_KEY) throw new DOMException('blocked', 'SecurityError')
      return readStorage(key)
    })
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('region', { name: 'Mine' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
  })

  it('drops the created-list marker from the URL once read', async () => {
    navigation.search = `?created=${WEDDING_LIST_ID}`
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: "Léa & Axel's wedding" })
    expect(router.replace).toHaveBeenCalledWith('/lists', { scroll: false })
  })
})

describe('buildCopyTitle', () => {
  const t = createEnglishServerTranslate()

  it('suffixes the title of the copy', () => {
    expect(buildCopyTitle('Ben turns 6', t)).toBe('Ben turns 6 (copy)')
  })

  it('shortens a long title so the copy stays within the limit', () => {
    const copyTitle = buildCopyTitle('a'.repeat(MAX_LIST_TITLE_LENGTH), t)

    expect(copyTitle).toHaveLength(MAX_LIST_TITLE_LENGTH)
    expect(copyTitle.endsWith(' (copy)')).toBe(true)
  })
})

describe('resolveDuplicateListErrorId', () => {
  it('tells a gone list, the rate limit and the connection apart', () => {
    const buildError = (code: string): ApiError =>
      new ApiError({ status: 400, code, message: 'nope', metadata: {} })

    expect(resolveDuplicateListErrorId(buildError('NOT_FOUND'))).toBe(
      'lists.duplicate.error_not_found',
    )
    expect(resolveDuplicateListErrorId(buildError('RATE_LIMIT_EXCEEDED'))).toBe(
      'lists.duplicate.error_rate_limit',
    )
    expect(resolveDuplicateListErrorId(buildError(ClientErrorCode.NETWORK_ERROR))).toBe(
      'lists.duplicate.error_connection',
    )
    expect(resolveDuplicateListErrorId(new Error('boom'))).toBe('lists.duplicate.error_unexpected')
  })
})

describe('parseCreatedListId', () => {
  it('accepts a list id and ignores anything else', () => {
    expect(parseCreatedListId(WEDDING_LIST_ID)).toBe(WEDDING_LIST_ID)
    expect(parseCreatedListId('../profile')).toBeNull()
    expect(parseCreatedListId(null)).toBeNull()
  })
})

describe('splitListsByOwnership', () => {
  it('treats a list without an owner as shared', () => {
    const orphanList = buildList({ id: PARTY_LIST_ID, owner: null })

    expect(splitListsByOwnership([WEDDING_LIST, orphanList], LEA_ID)).toEqual({
      mine: [WEDDING_LIST],
      shared: [orphanList],
    })
  })
})

describe('getListPeople', () => {
  it('lists the owner and accepted collaborators once, without pending invites', () => {
    const listWithOwnerCollaborator = buildList({
      collaborators: [
        {
          inviteId: null,
          user: member(LEA_ID, 'Léa'),
          invitedEmail: null,
          status: 'accepted',
          role: 'owner',
          expiresAt: null,
        },
        ...WEDDING_LIST.collaborators,
      ],
    })

    expect(
      getListPeople(listWithOwnerCollaborator, OccasionPapers.LILAC).map(({ name }) => name),
    ).toEqual(['Léa', 'Axel'])
  })
})
