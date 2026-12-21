import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  InspirationListSummaryParsed,
  ListDetailParsed,
  ListItemDetailParsed,
  ListsCreateRequestInput,
  ListsGetItemsResponseParsed,
  ListsListResponseParsed,
  OccasionTypeSummaryParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { ApiError } from '@keimelion/sdk/client'
import type {
  AddCatalogItemInput,
  DuplicateListInput,
  UpdateListInput,
} from '@/data-access/lists/lists.api'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildEditorItems,
  buildEditorList,
  buildMyList,
  buildListItem,
  buildPublicList,
  buildShopSource,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { saveStoredUser } from '@/data-access/_shared/auth-storage'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'
import { ExampleListView } from './components/example-list-view'
import { getPriceRange } from './examples'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const session = vi.hoisted(() => ({ state: 'none' }))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<() => Promise<ListsListResponseParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
  addCatalogItemToList: vi.fn<(input: AddCatalogItemInput) => Promise<ListItemDetailParsed>>(),
  duplicateList: vi.fn<(input: DuplicateListInput) => Promise<ListDetailParsed>>(),
  createList: vi.fn<(input: ListsCreateRequestInput) => Promise<ListDetailParsed>>(),
  updateList: vi.fn<(input: UpdateListInput) => Promise<ListDetailParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn(), notifySuccess: vi.fn() }))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/en/inspiration/first-year-essentials',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/features/auth/hooks/use-session-state', () => ({
  useSessionState: () => session.state,
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/notify', () => notifications)

const SLUG = 'first-year-essentials'
const STROLLER_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
const CATALOG_ITEM_ID = '50000000-0000-4000-8000-000000000009'
const COPY_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
const WEDDING: OccasionTypeSummaryParsed = {
  id: WEDDING_TYPE_ID,
  slug: 'wedding',
  label: 'Wedding',
  emoji: null,
}
const STROLLER = {
  ...buildListItem({
    id: STROLLER_ID,
    name: 'Convertible stroller',
    creatorNote: 'our favourite',
    sources: [buildShopSource('349.00')],
  }),
  itemId: CATALOG_ITEM_ID,
  customName: 'Convertible stroller',
  customUrl: 'https://shop.example/stroller',
}
const TEA_SET = buildListItem({
  id: TEA_SET_ID,
  name: 'Stoneware tea set for six',
  sources: [buildShopSource('64.00')],
})
const OTHER_EXAMPLE = {
  id: '60000000-0000-4000-8000-000000000001',
  slug: 'a-cosy-birthday',
  title: 'A cosy birthday',
  itemCount: 7,
  occasionType: { id: '70000000-0000-4000-8000-000000000001', slug: 'birthday', label: 'Birthday' },
} as InspirationListSummaryParsed
const LEA = {
  id: LEA_ID,
  email: 'lea@example.com',
  username: 'Léa',
  role: 'user',
  emailVerificationDeadlineAt: null,
} as UserDetailParsed
const ADD_STROLLER = /^Add ?Convertible stroller$/

function renderExample(): void {
  renderWithQueryClient(
    <>
      <MyListsLibraryLoader />
      <ExampleListView
        list={{
          ...buildPublicList([STROLLER, TEA_SET]),
          slug: SLUG,
          title: 'The first-year essentials',
          description: 'What a new home really needs.',
          isInspiration: true,
        }}
        occasion={WEDDING}
        otherExamples={[OTHER_EXAMPLE]}
      />
    </>,
  )
}

function signIn(): void {
  session.state = 'active'
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  saveStoredUser(LEA)
  listsApi.fetchListItems.mockResolvedValue(buildEditorItems([]))
  listsApi.fetchLists.mockResolvedValue({
    items: [buildMyList()],
    pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
  })
}

beforeEach(() => {
  mockDesktopViewport(false)
  localStorage.clear()
  navigation.search = ''
  session.state = 'none'
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('getPriceRange', () => {
  it('spans the cheapest and the dearest gift in the first currency', () => {
    expect(getPriceRange([STROLLER, TEA_SET])).toEqual({ min: 64, max: 349, currency: 'EUR' })
  })

  it('is null when no gift has a price', () => {
    expect(getPriceRange([buildListItem({ id: TEA_SET_ID, name: 'Tea', sources: [] })])).toBeNull()
  })
})

describe('ExampleListView', () => {
  it('shows the example card, its gifts with Add, and the other examples', () => {
    renderExample()

    expect(screen.getByRole('heading', { level: 1, name: 'The first-year essentials' }))
    expect(screen.getByText('What a new home really needs.')).toBeInTheDocument()
    expect(screen.getByText(/2 gifts/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ADD_STROLLER })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /A cosy birthday/ })[0]).toHaveAttribute(
      'href',
      '/en/inspiration/a-cosy-birthday',
    )
  })

  it('opens the sign-up gate for a visitor and brings them back to the gift', async () => {
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: ADD_STROLLER }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fen%2Finspiration%2F${SLUG}%3Fadd%3D${STROLLER_ID}`,
    )
  })

  it('adds a copy of one gift to a list of the signed-in user', async () => {
    signIn()
    listsApi.addCatalogItemToList.mockResolvedValue(STROLLER)
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: ADD_STROLLER }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(
      await within(dialog).findByRole('button', { name: "Add to Léa & Axel's wedding" }),
    )

    await waitFor(() => {
      expect(listsApi.addCatalogItemToList).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        item: {
          itemId: CATALOG_ITEM_ID,
          customName: 'Convertible stroller',
          customUrl: 'https://shop.example/stroller',
          quantityDesired: 1,
        },
      })
    })
  })

  it('marks the gifts already in one of my lists, and only those', async () => {
    signIn()
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([STROLLER]))
    renderExample()

    expect(await screen.findAllByText('In my list')).toHaveLength(1)
    const strollerCard = screen.getByText('In my list').closest('li')
    expect(strollerCard).toHaveTextContent('Convertible stroller')

    await userEvent.click(screen.getByRole('button', { name: ADD_STROLLER }))
    const dialog = await screen.findByRole('dialog')
    expect(
      await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ }),
    ).toHaveTextContent('already in it')
    expect(listsApi.fetchListItems).toHaveBeenCalledTimes(1)
  })

  it('marks nothing and loads nothing for a visitor', () => {
    renderExample()

    expect(screen.queryByText('In my list')).not.toBeInTheDocument()
    expect(listsApi.fetchLists).not.toHaveBeenCalled()
    expect(listsApi.fetchListItems).not.toHaveBeenCalled()
  })

  it('selects every gift and adds them to the chosen list in one go', async () => {
    signIn()
    listsApi.addCatalogItemToList.mockResolvedValue(STROLLER)
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Choose a few gifts' }))
    expect(screen.getByText('Tick the gifts you like')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ADD_STROLLER })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Choose Convertible stroller' }))
    expect(screen.getByText('1 gift chosen')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Select all' }))
    expect(screen.getByText('2 gifts chosen')).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Add the 2' }))

    await waitFor(() => {
      expect(notifications.notifySuccess).toHaveBeenCalledWith(
        expect.objectContaining({ title: "2 gifts added to Léa & Axel's wedding" }),
      )
    })
    expect(listsApi.addCatalogItemToList).toHaveBeenCalledTimes(2)
    expect(screen.queryByText('2 gifts chosen')).not.toBeInTheDocument()
  })

  it('counts the gifts that were already in the list as not added', async () => {
    signIn()
    listsApi.addCatalogItemToList.mockResolvedValueOnce(STROLLER).mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: 'LIST_ITEM_ALREADY_EXISTS',
        message: 'exists',
        metadata: { listItemId: TEA_SET_ID, quantityDesired: 1 },
      }),
    )
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Choose a few gifts' }))
    await userEvent.click(screen.getByRole('button', { name: 'Select all' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Add the 2' }))

    await waitFor(() => {
      expect(notifications.notifySuccess).toHaveBeenCalledWith(
        expect.objectContaining({ title: "1 gift added to Léa & Axel's wedding" }),
      )
    })
  })

  it('sends a visitor to sign up with the chosen gifts, then resumes the selection', async () => {
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Choose a few gifts' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Choose Convertible stroller' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add it' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fen%2Finspiration%2F${SLUG}%3Fgifts%3D${STROLLER_ID}`,
    )
  })

  it('reopens the selection named in the URL after signing up', () => {
    navigation.search = `gifts=${STROLLER_ID},unknown`
    renderExample()

    expect(screen.getByText('1 gift chosen')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Choose Convertible stroller' })).toBeChecked()
  })

  it('opens the sign-up gate for a visitor who wants to start from the example', async () => {
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Start with this list' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fen%2Finspiration%2F${SLUG}%3Fstart%3D${WEDDING_LIST_ID}`,
    )
    expect(listsApi.duplicateList).not.toHaveBeenCalled()
  })

  it('copies the example under the chosen name, then opens the copy', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockResolvedValue(buildEditorList({ id: COPY_ID }))
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Start with this list' }))
    const dialog = await screen.findByRole('dialog', { name: 'Start your list from this one?' })
    expect(within(dialog).getByRole('switch', { name: 'Take the 2 gifts' })).toBeChecked()
    const title = within(dialog).getByRole('textbox', { name: /Name/ })
    expect(title).toHaveValue('Wedding')
    await userEvent.clear(title)
    await userEvent.type(title, 'Our home')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create my list' }))

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${COPY_ID}?created=${COPY_ID}`)
    })
    expect(listsApi.duplicateList).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      title: 'Our home',
    })
    expect(listsApi.updateList).not.toHaveBeenCalled()
  })

  it('creates an empty list with the occasion when the gifts are left out', async () => {
    session.state = 'active'
    listsApi.createList.mockResolvedValue(buildEditorList({ id: COPY_ID }))
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Start with this list' }))
    const dialog = await screen.findByRole('dialog', { name: 'Start your list from this one?' })
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Take the 2 gifts' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create my list' }))

    await waitFor(() => {
      expect(listsApi.createList).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Wedding', occasionTypeId: WEDDING_TYPE_ID }),
      )
    })
    expect(listsApi.duplicateList).not.toHaveBeenCalled()
  })

  it('offers to start from the example again after signing in', async () => {
    session.state = 'active'
    navigation.search = `start=${WEDDING_LIST_ID}`
    renderExample()

    expect(
      await screen.findByRole('dialog', { name: 'Start your list from this one?' }),
    ).toBeInTheDocument()
    expect(router.replace).toHaveBeenCalledWith(`/en/inspiration/${SLUG}`, { scroll: false })
  })

  it('says why the example could not be copied', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockRejectedValue(
      new ApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'slow', metadata: {} }),
    )
    renderExample()

    await userEvent.click(screen.getByRole('button', { name: 'Start with this list' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create my list' }))

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't copy this list",
        description: "You've made several copies in a row. Wait a minute, then try again.",
      })
    })
    expect(router.push).not.toHaveBeenCalled()
  })
})
