import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type {
  CollaboratorsListInvitesQueryInput,
  CollaboratorsListInvitesResponseParsed,
  ListsGetItemsResponseParsed,
  ListsListQueryInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UserDetailParsed,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
  UsersListViewedListsQueryInput,
  UsersListViewedListsResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { renderWithQueryClient } from '@/test/test-utils'
import { FriendsListsSection, ReservationsSection } from './components/lists-overview-sections'
import { ListsGreeting } from './components/lists-greeting'
import { ListsStage } from './components/lists-stage'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { buildEditorItems, buildListItem, buildPublicList } from '@/test/list-fixtures'
import { RecordListVisit } from '@/features/public-list/components/record-list-visit'
import { ExtensionPresences, setExtensionPresence } from '@/lib/extension-presence'
import { MyLists } from './components/my-lists'
import { MyListsLibraryLoader } from './components/my-lists-library-loader'
import { resolveDuplicateListErrorId } from './duplicate-list'
import { parseCreatedListId } from './lists.input-schemas'
import { getListPeople, splitListsByOwnership } from './my-lists'
import type { MyList } from './my-lists'
import { Seasons } from './season'
import type { ViewedList } from './viewed-lists'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<(query: ListsListQueryInput) => Promise<ListsListResponseParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const usersApi = vi.hoisted(() => ({
  fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>(),
  fetchMyReservations:
    vi.fn<
      (query: UsersListReservationsQueryInput) => Promise<UsersListReservationsResponseParsed>
    >(),
  fetchViewedLists:
    vi.fn<(query: UsersListViewedListsQueryInput) => Promise<UsersListViewedListsResponseParsed>>(),
  recordViewedList: vi.fn<(slug: string) => Promise<void>>(),
  removeViewedList: vi.fn<(slug: string) => Promise<void>>(),
}))
const notify = vi.hoisted(() => ({ notifyError: vi.fn() }))
const collaboratorsApi = vi.hoisted(() => ({
  fetchMyListInvites:
    vi.fn<
      (query: CollaboratorsListInvitesQueryInput) => Promise<CollaboratorsListInvitesResponseParsed>
    >(),
  declineListInviteById: vi.fn<(inviteId: string) => Promise<void>>(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/lists',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/notify', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...notify,
}))
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)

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
const EXTENSION_ID = 'abcdefghijklmnopabcdefghijklmnop'
const EXTENSION_STORE_URL = `https://chromewebstore.google.com/detail/${EXTENSION_ID}`
const CREATED_AT = new Date('2026-11-01T00:00:00.000Z')

const OCCASION_TYPES: OccasionTypesListResponseParsed = [
  { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  { id: BIRTH_TYPE_ID, slug: 'birth', label: 'Birth', emoji: null },
]

const LEA: UserDetailParsed = {
  id: LEA_ID,
  email: 'lea@example.com',
  username: 'Léa',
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
    visibility: 'private',
    occasionTypeId: WEDDING_TYPE_ID,
    eventDate: '2027-06-14',
    coverImage: null,
    owner: member(LEA_ID, 'Léa'),
    collaborators: [],
    tags: [],
    personalNote: null,
    isInspiration: false,
    language: null,
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    itemCount: 0,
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

function signIn(): void {
  saveSession('access', 'refresh', LEA)
}

function card(title: string): HTMLElement {
  const item = screen.getByRole('link', { name: title }).closest('li')
  if (item === null) throw new Error(`No card for ${title}`)
  return item
}

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_EXTENSION_ID', EXTENSION_ID)
  vi.resetAllMocks()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(TODAY)
  localStorage.clear()
  navigation.search = ''
  reducedMotionPreference.isReduced = false
  listsApi.fetchLists.mockResolvedValue(listsPage([WEDDING_LIST, BIRTH_LIST]))
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue(OCCASION_TYPES)
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  collaboratorsApi.fetchMyListInvites.mockResolvedValue({
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('ListsGreeting', () => {
  it('greets the user by name once the account loads', async () => {
    renderWithQueryClient(<ListsGreeting />)

    expect(screen.queryByText(/^hi/)).not.toBeInTheDocument()
    expect(await screen.findByText('hi Léa!')).toBeInTheDocument()
  })

  it('leaves no greeting for a user without a name', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({ ...LEA, username: null })
    const { container } = renderWithQueryClient(<ListsGreeting />)

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement()
    })
  })
})

describe('MyLists', () => {
  it('shows a loading skeleton while the lists load', () => {
    renderWithQueryClient(<MyLists />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading your lists')
  })

  it('puts the lists I own and the ones I co-edit in one group, then New list', async () => {
    renderWithQueryClient(<MyLists />)

    const mine = await screen.findByRole('region', { name: 'My lists' })
    expect(
      within(mine)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(["Léa & Axel's wedding", 'Baby Nour'])
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(within(card('Baby Nour')).getByText(/^for /)).toBeInTheDocument()
    expect(within(card("Léa & Axel's wedding")).queryByText(/^for /)).not.toBeInTheDocument()
    expect(within(card("Léa & Axel's wedding")).getByText(/^(Private|Public)$/)).toBeInTheDocument()
    expect(
      within(mine).getByRole('link', { name: 'New list Wedding, birth, birthday…' }),
    ).toHaveAttribute('href', '/lists/new')
    expect(card('Baby Nour').nextElementSibling).toHaveTextContent(/^New list/)
    expect(listsApi.fetchLists).toHaveBeenCalledWith({
      page: 1,
      limit: 100,
      sort: 'createdAt:desc',
    })
  })

  it('shows the occasion, the date, the countdown and the people on a card', async () => {
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('region', { name: 'My lists' })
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

    await screen.findByRole('region', { name: 'My lists' })
    const birthCard = card('Baby Nour')
    expect(birthCard).toHaveTextContent('Birth · Due in May')
    expect(within(birthCard).getByText('due in May')).toBeInTheDocument()
  })

  it('shows no countdown on a list without a date', async () => {
    listsApi.fetchLists.mockResolvedValue(listsPage([UNDATED_LIST]))
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: 'Just because' })
    expect(card('Just because')).not.toHaveTextContent(/\bin \d+ (days|months)\b/)
    expect(within(card('Just because')).getByText('Add a date')).toBeInTheDocument()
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

  it('does not offer the extension when none is configured', async () => {
    setExtensionPresence(ExtensionPresences.ABSENT)
    vi.stubEnv('NEXT_PUBLIC_EXTENSION_ID', '')
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('region', { name: 'My lists' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
  })

  it.each([ExtensionPresences.INSTALLED, ExtensionPresences.UNKNOWN])(
    'does not offer the extension while its presence is %s',
    async (presence) => {
      setExtensionPresence(presence)
      renderWithQueryClient(<MyLists />)

      expect(await screen.findByRole('region', { name: 'My lists' })).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
    },
  )

  it('offers the extension until it is dismissed, and remembers the dismissal', async () => {
    setExtensionPresence(ExtensionPresences.ABSENT)
    const user = userEvent.setup()
    const { unmount } = renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('link', { name: 'Get it' })).toHaveAttribute(
      'href',
      EXTENSION_STORE_URL,
    )
    await user.click(screen.getByRole('button', { name: 'Hide the extension tile' }))
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
    })
    unmount()

    renderWithQueryClient(<MyLists />)
    await screen.findByRole('region', { name: 'My lists' })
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
    expect(await screen.findByRole('region', { name: 'My lists' })).toBeInTheDocument()
  })

  it('does not blame the connection when the server fails', async () => {
    listsApi.fetchLists.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByText(/try again in a moment/)).toBeInTheDocument()
  })

  it('loads every page of lists, showing a list only once when the pages shift', async () => {
    listsApi.fetchLists
      .mockResolvedValueOnce(listsPage([WEDDING_LIST], 1, 2))
      .mockResolvedValueOnce(listsPage([WEDDING_LIST, BIRTH_LIST], 2, 2))
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('link', { name: 'Baby Nour' })).toBeInTheDocument()
    expect(listsApi.fetchLists).toHaveBeenLastCalledWith({
      page: 2,
      limit: 100,
      sort: 'createdAt:desc',
    })
    expect(screen.getAllByRole('link', { name: "Léa & Axel's wedding" })).toHaveLength(1)
  })

  it('shows how many gifts a card holds with three thumbs, never the number given', async () => {
    signIn()
    listsApi.fetchListItems.mockImplementation((listId) =>
      Promise.resolve(
        buildEditorItems(
          listId === WEDDING_LIST_ID
            ? ['1', '2', '3', '4'].map((position) =>
                buildListItem({
                  id: `gift-${position}`,
                  name: `Gift ${position}`,
                  itemStatus: 'reserved',
                  quantityReservedTotal: 1,
                }),
              )
            : [],
        ),
      ),
    )
    renderWithQueryClient(
      <>
        <MyListsLibraryLoader />
        <MyLists />
      </>,
    )

    const count = await screen.findByText('4 gifts')
    expect(count.previousElementSibling?.children).toHaveLength(3)
    expect(card("Léa & Axel's wedding")).not.toHaveTextContent(/given|reserved/i)
  })

  it('keeps the card without a count when its gifts cannot be loaded', async () => {
    signIn()
    listsApi.fetchListItems.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderWithQueryClient(
      <>
        <MyListsLibraryLoader />
        <MyLists />
      </>,
    )

    await screen.findByRole('link', { name: "Léa & Axel's wedding" })
    await waitFor(() => {
      expect(listsApi.fetchListItems).toHaveBeenCalled()
    })
    expect(card("Léa & Axel's wedding")).not.toHaveTextContent(/gift/)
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

    expect(await screen.findByRole('region', { name: 'My lists' })).toBeInTheDocument()
    expect(card("Léa & Axel's wedding")).toHaveTextContent('Wedding · June 14, 2027')
  })

  it('still shows the board when the browser blocks storage', async () => {
    setExtensionPresence(ExtensionPresences.ABSENT)
    const readStorage = localStorage.getItem.bind(localStorage)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) => {
      if (key === EXTENSION_TILE_DISMISSED_KEY) throw new DOMException('blocked', 'SecurityError')
      return readStorage(key)
    })
    renderWithQueryClient(<MyLists />)

    expect(await screen.findByRole('region', { name: 'My lists' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Get it' })).not.toBeInTheDocument()
  })

  it('drops the created-list marker from the URL once read', async () => {
    navigation.search = `?created=${WEDDING_LIST_ID}`
    renderWithQueryClient(<MyLists />)

    await screen.findByRole('link', { name: "Léa & Axel's wedding" })
    expect(router.replace).toHaveBeenCalledWith('/lists', { scroll: false })
  })
})

describe('My lists sections', () => {
  const NO_RESERVATIONS: UsersListReservationsResponseParsed = {
    items: [],
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  }

  function invitesPage(total: number): CollaboratorsListInvitesResponseParsed {
    const items = Array.from({ length: total }, (_, index) => ({
      id: `9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9${String(index)}`,
      list: { id: BIRTH_LIST_ID, title: 'Baby Nour', occasionTypeId: null },
      inviter: { id: SAM_ID, username: 'Sam', avatar: null },
      invitedEmail: 'lea@example.com',
      role: 'editor' as const,
      createdAt: CREATED_AT,
      expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    }))
    return { items, pagination: { page: 1, limit: 20, total, totalPages: 1 } }
  }

  beforeEach(() => {
    usersApi.fetchMyReservations.mockResolvedValue(NO_RESERVATIONS)
  })

  describe("My friends' lists", () => {
    const NOUR_LIST: ViewedList = {
      ...buildPublicList([buildListItem({ id: PARTY_LIST_ID, name: 'Tea set' })]),
      id: BIRTH_LIST_ID,
      title: 'Baby Nour',
      slug: 'baby-nour',
      eventDate: null,
      owner: { id: SAM_ID, username: 'Sam', avatar: null },
    }
    const WEDDING_VIEWED: ViewedList = { ...buildPublicList([]), title: 'Our wedding' }

    function viewedPage(items: ViewedList[], page = 1, totalPages = 1) {
      return { items, pagination: { page, limit: 12, total: items.length, totalPages } }
    }

    function cardTitles(): (string | null)[] {
      return screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent)
    }

    it('shows the placeholder when no list was opened', async () => {
      usersApi.fetchViewedLists.mockResolvedValue(viewedPage([]))
      renderWithQueryClient(<FriendsListsSection />)

      const section = screen.getByRole('region', { name: "My friends' lists" })
      expect(
        await within(section).findByRole('heading', { name: "No friend's list yet" }),
      ).toBeVisible()
    })

    it('shows one card per list in the order of the API, linked to the public page', async () => {
      usersApi.fetchViewedLists.mockResolvedValue(
        viewedPage([NOUR_LIST, WEDDING_VIEWED, NOUR_LIST]),
      )
      renderWithQueryClient(<FriendsListsSection />)

      const link = await screen.findByRole('link', { name: 'Baby Nour' })
      expect(link).toHaveAttribute('href', '/l/baby-nour')
      expect(cardTitles()).toEqual(['Baby Nour', 'Our wedding'])
      expect(within(card('Baby Nour')).getByText('for Sam')).toBeInTheDocument()
      expect(within(card('Baby Nour')).getByText('1 gift')).toBeInTheDocument()
      expect(within(card('Baby Nour')).queryByText('Add a date')).not.toBeInTheDocument()
    })

    it('loads the next page on demand', async () => {
      usersApi.fetchViewedLists.mockImplementation(({ page }) =>
        Promise.resolve(
          page === 1 ? viewedPage([NOUR_LIST], 1, 2) : viewedPage([WEDDING_VIEWED], 2, 2),
        ),
      )
      const user = userEvent.setup()
      renderWithQueryClient(<FriendsListsSection />)

      await user.click(await screen.findByRole('button', { name: 'Show more lists' }))

      expect(await screen.findByRole('link', { name: 'Our wedding' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Show more lists' })).not.toBeInTheDocument()
    })

    it('removes a card at once, before the API answers', async () => {
      usersApi.fetchViewedLists.mockResolvedValueOnce(viewedPage([NOUR_LIST, WEDDING_VIEWED]))
      usersApi.fetchViewedLists.mockResolvedValue(viewedPage([WEDDING_VIEWED]))
      const removal = Promise.withResolvers<undefined>()
      usersApi.removeViewedList.mockReturnValue(removal.promise)
      const user = userEvent.setup()
      renderWithQueryClient(<FriendsListsSection />)

      await user.click(
        await screen.findByRole('button', { name: "Remove Baby Nour from my friends' lists" }),
      )

      await waitFor(() => {
        expect(cardTitles()).toEqual(['Our wedding'])
      })
      removal.resolve(undefined)
      await waitFor(() => {
        expect(usersApi.fetchViewedLists).toHaveBeenCalledTimes(2)
      })
      expect(usersApi.removeViewedList).toHaveBeenCalledWith('baby-nour')
      expect(cardTitles()).toEqual(['Our wedding'])
    })

    it('brings the card back with an error message when the removal fails', async () => {
      usersApi.fetchViewedLists.mockResolvedValue(viewedPage([NOUR_LIST]))
      usersApi.removeViewedList.mockRejectedValue(new Error('Network down'))
      const user = userEvent.setup()
      renderWithQueryClient(<FriendsListsSection />)

      await user.click(
        await screen.findByRole('button', { name: "Remove Baby Nour from my friends' lists" }),
      )

      await waitFor(() => {
        expect(notify.notifyError).toHaveBeenCalledOnce()
      })
      expect(await screen.findByRole('link', { name: 'Baby Nour' })).toBeInTheDocument()
    })

    it('offers to try again when the lists cannot be loaded', async () => {
      usersApi.fetchViewedLists.mockRejectedValueOnce(new Error('Server down'))
      usersApi.fetchViewedLists.mockResolvedValue(viewedPage([NOUR_LIST]))
      const user = userEvent.setup()
      renderWithQueryClient(<FriendsListsSection />)

      expect(
        await screen.findByRole('heading', { name: "Your friends' lists are hiding" }),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Try again' }))

      expect(await screen.findByRole('link', { name: 'Baby Nour' })).toBeInTheDocument()
    })

    it('records the visit of a public list and stays silent when it fails', async () => {
      usersApi.recordViewedList.mockRejectedValue(new Error('Server down'))
      renderWithQueryClient(<RecordListVisit slug="baby-nour" />)

      await waitFor(() => {
        expect(usersApi.recordViewedList).toHaveBeenCalledExactlyOnceWith('baby-nour')
      })
      expect(notify.notifyError).not.toHaveBeenCalled()
    })
  })

  it("shows the gifts I'm giving with their empty state", async () => {
    renderWithQueryClient(<ReservationsSection />)

    const section = await screen.findByRole('region', { name: "Gifts I'm giving" })
    expect(within(section).getByText("shh, it's a surprise")).toBeInTheDocument()
    expect(await within(section).findByText('No gift reserved yet')).toBeInTheDocument()
  })

  describe('invitation in the header', () => {
    it('shows the letter after the title, Decline under Later', async () => {
      collaboratorsApi.fetchMyListInvites.mockResolvedValue(invitesPage(1))
      const user = userEvent.setup()
      renderWithQueryClient(<ListsStage serverSeason={Seasons.AUTUMN} />)

      const letter = await screen.findByRole('article')
      expect(within(letter).getByText("you're invited!")).toBeInTheDocument()
      expect(letter).toHaveTextContent('Sam would like to prepare it with you')
      expect(within(letter).getByText(/^RSVP by /)).toBeInTheDocument()
      const title = screen.getByRole('heading', { level: 1, name: 'My lists' })
      expect(title.compareDocumentPosition(letter)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
      await user.click(within(letter).getByRole('button', { name: 'Later' }))
      expect(await screen.findByRole('menuitem', { name: 'Decline' })).toBeInTheDocument()
    })

    it('shows one letter at a time, the next one once the first is declined', async () => {
      const [first, second] = invitesPage(2).items
      if (first === undefined || second === undefined) throw new Error('Two invitations expected')
      const nextInvite = { ...second, list: { ...second.list, title: 'Kim turns 40' } }
      const page = invitesPage(2)
      collaboratorsApi.fetchMyListInvites
        .mockResolvedValueOnce({ ...page, items: [first, nextInvite] })
        .mockResolvedValue({ ...page, items: [nextInvite] })
      collaboratorsApi.declineListInviteById.mockResolvedValue(undefined)
      const user = userEvent.setup()
      renderWithQueryClient(<ListsStage serverSeason={Seasons.AUTUMN} />)

      const letter = await screen.findByRole('article')
      expect(letter).toHaveTextContent('Baby Nour')
      expect(screen.queryByText('Kim turns 40')).not.toBeInTheDocument()
      await user.click(within(letter).getByRole('button', { name: 'Later' }))
      await user.click(await screen.findByRole('menuitem', { name: 'Decline' }))

      expect(await screen.findByText('Kim turns 40')).toBeInTheDocument()
      expect(screen.getAllByRole('article')).toHaveLength(1)
      expect(collaboratorsApi.declineListInviteById).toHaveBeenCalledExactlyOnceWith(first.id)
    })

    it('hides the main group of the landscape while a letter is shown', async () => {
      collaboratorsApi.fetchMyListInvites.mockResolvedValue(invitesPage(1))
      const { container } = renderWithQueryClient(<ListsStage serverSeason={Seasons.AUTUMN} />)

      await screen.findByRole('article')
      await waitFor(() => {
        expect(container.querySelector('.sn')).toBeInTheDocument()
      })
      expect(container.querySelector('.mn')).not.toBeInTheDocument()
    })

    it('shows the whole landscape of the season without an invitation', async () => {
      const { container } = renderWithQueryClient(<ListsStage serverSeason={Seasons.AUTUMN} />)

      await waitFor(() => {
        expect(container.querySelector('.mn')).toBeInTheDocument()
      })
      expect(container.querySelector('#a-g')).toBeInTheDocument()
      expect(screen.queryByRole('article')).not.toBeInTheDocument()
    })

    it('offers to try again when the invitations cannot be loaded', async () => {
      collaboratorsApi.fetchMyListInvites
        .mockRejectedValueOnce(new Error('Server down'))
        .mockResolvedValue(invitesPage(1))
      const user = userEvent.setup()
      renderWithQueryClient(<ListsStage serverSeason={Seasons.AUTUMN} />)

      expect(await screen.findByRole('alert')).toHaveTextContent(
        "We couldn't load your invitations.",
      )
      await user.click(screen.getByRole('button', { name: 'Try again' }))
      expect(await screen.findByRole('article')).toBeInTheDocument()
    })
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
