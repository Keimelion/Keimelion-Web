import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type {
  CollaboratorsListInvitesResponseParsed,
  ListDetailParsed,
  ListsCreateRequestInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UserDetailParsed,
  UsersListReservationsResponseParsed,
  UsersListViewedListsResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildEditorList, buildPublicList } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { ListsAround } from './components/lists-around'
import { ListsStage } from './components/lists-stage'
import { MyLists } from './components/my-lists'
import { resetFirstVisit } from './first-visit-store'
import { Seasons } from './season'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<() => Promise<ListsListResponseParsed>>(),
  createList: vi.fn<(input: ListsCreateRequestInput) => Promise<ListDetailParsed>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const usersApi = vi.hoisted(() => ({
  fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>(),
  fetchMyReservations: vi.fn<() => Promise<UsersListReservationsResponseParsed>>(),
  fetchViewedLists: vi.fn<() => Promise<UsersListViewedListsResponseParsed>>(),
}))
const collaboratorsApi = vi.hoisted(() => ({
  fetchMyListInvites: vi.fn<() => Promise<CollaboratorsListInvitesResponseParsed>>(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/lists',
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)

const CREATED_AT = new Date('2026-11-01T00:00:00.000Z')
const WEDDING_TYPE_ID = 'a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1'
const BIRTH_TYPE_ID = 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2'
const NEW_LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const EMPTY_PAGE = { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }
const LATER_MESSAGE = /^Your friends' and family's lists/

const LEA: UserDetailParsed = {
  id: '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90',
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
  locale: 'en',
  emailVerifiedAt: CREATED_AT,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
}

function nameField(): HTMLElement {
  return screen.getByLabelText('The name of your list')
}

beforeEach(() => {
  vi.resetAllMocks()
  resetFirstVisit()
  listsApi.fetchLists.mockResolvedValue(EMPTY_PAGE)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
    { id: BIRTH_TYPE_ID, slug: 'birth', label: 'Birth', emoji: null },
  ])
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  usersApi.fetchMyReservations.mockResolvedValue(EMPTY_PAGE)
  usersApi.fetchViewedLists.mockResolvedValue(EMPTY_PAGE)
  collaboratorsApi.fetchMyListInvites.mockResolvedValue(EMPTY_PAGE)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('FirstVisit', () => {
  it('asks for the name only once an occasion is picked, and suggests one', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<MyLists />)

    const wedding = await screen.findByRole('button', { name: 'Wedding' })
    expect(screen.queryByLabelText('The name of your list')).not.toBeInTheDocument()
    await user.click(wedding)

    expect(wedding).toHaveAttribute('aria-pressed', 'true')
    expect(nameField()).toHaveValue('Our wedding')
    await user.click(screen.getByRole('button', { name: 'Birth' }))
    expect(nameField()).toHaveValue('Baby on the way')
  })

  it('keeps the name the user typed when the occasion changes', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Wedding' }))
    await user.clear(nameField())
    await user.type(nameField(), 'Baby Nour')
    await user.click(screen.getByRole('button', { name: 'Birth' }))

    expect(nameField()).toHaveValue('Baby Nour')
  })

  it('puts the suggested name back when the field is left empty', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Wedding' }))
    await user.clear(nameField())
    await user.tab()

    expect(nameField()).toHaveValue('Our wedding')
  })

  it('creates the list, then leads to its first gift', async () => {
    const user = userEvent.setup()
    listsApi.createList.mockResolvedValue(
      buildEditorList({ id: NEW_LIST_ID, title: 'Our wedding', occasionTypeId: WEDDING_TYPE_ID }),
    )
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Wedding' }))
    await user.click(screen.getByRole('button', { name: 'Create my list' }))

    const ready = await screen.findByRole('region', { name: 'Your list is ready' })
    expect(screen.getByRole('heading', { name: 'Your list is ready' })).toHaveFocus()
    expect(within(ready).getByRole('link', { name: 'Our wedding' })).toBeInTheDocument()
    expect(within(ready).getByText('Ready for a first gift')).toBeInTheDocument()
    expect(within(ready).getByRole('link', { name: 'Add a first gift' })).toHaveAttribute(
      'href',
      `/lists/${NEW_LIST_ID}`,
    )
    expect(listsApi.createList).toHaveBeenCalledWith({
      title: 'Our wedding',
      occasionTypeId: WEDDING_TYPE_ID,
      eventDate: null,
      tags: [],
      description: null,
    })
  })

  it('keeps the form and explains when the list cannot be created', async () => {
    const user = userEvent.setup()
    listsApi.createList.mockRejectedValue(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    renderWithQueryClient(<MyLists />)

    await user.click(await screen.findByRole('button', { name: 'Wedding' }))
    await user.click(screen.getByRole('button', { name: 'Create my list' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(nameField()).toHaveValue('Our wedding')
    expect(screen.getByRole('button', { name: 'Create my list' })).toBeEnabled()
  })

  it('takes the header to the picked occasion, then back to the season on leaving', async () => {
    const user = userEvent.setup()
    const { container, rerender } = renderWithQueryClient(
      <>
        <ListsStage serverSeason={Seasons.WINTER} />
        <MyLists />
      </>,
    )

    expect(await screen.findByText('welcome, Léa!')).toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Wedding' }))
    expect(container.querySelector('.bg-sky-wedding')).toBeInTheDocument()
    rerender(<ListsStage serverSeason={Seasons.WINTER} />)
    await waitFor(() => {
      expect(container.querySelector('.bg-sky-wedding')).not.toBeInTheDocument()
    })
  })
})

describe('ListsAround', () => {
  it('sums up the other lists in one line while there is nothing to show', async () => {
    renderWithQueryClient(<ListsAround />)

    expect(await screen.findByText(LATER_MESSAGE)).toBeInTheDocument()
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  it("shows a friend's list already opened, even before a first list", async () => {
    usersApi.fetchViewedLists.mockResolvedValue({
      items: [{ ...buildPublicList([]), title: 'Our big day' }],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    })
    renderWithQueryClient(<ListsAround />)

    expect(await screen.findByRole('link', { name: 'Our big day' })).toBeInTheDocument()
    expect(screen.queryByText(LATER_MESSAGE)).not.toBeInTheDocument()
  })
})
