import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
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
  buildCategory,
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
import type { PublicList } from '@/features/public-list/public-list'
import { saveStoredUser } from '@/data-access/_shared/auth-storage'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'
import { InspirationListView } from './components/inspiration-list-view'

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
const LEA = {
  id: LEA_ID,
  email: 'lea@example.com',
  username: 'Léa',
  role: 'user',
  emailVerificationDeadlineAt: null,
} as UserDetailParsed
const CHOOSE = /^Choose gifts/
const BABY_ID = '40000000-0000-4000-8000-000000000001'
const KITCHEN_ID = '40000000-0000-4000-8000-000000000002'
const ADD_STROLLER = /^Add ?Convertible stroller$/

function renderList(items: PublicList['items'] = [STROLLER, TEA_SET]): void {
  renderWithQueryClient(
    <>
      <MyListsLibraryLoader />
      <InspirationListView
        list={{
          ...buildPublicList(items),
          slug: SLUG,
          title: 'The first-year essentials',
          isInspiration: true,
          language: 'en',
        }}
        occasion={WEDDING}
        cover={null}
        heading={<h1>The first-year essentials</h1>}
        description={<p>What a new home really needs.</p>}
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

describe('InspirationListView', () => {
  it('shows the gifts with Add, their price and the shop link, without Reserve', () => {
    renderList()

    expect(screen.getByRole('heading', { level: 2, name: 'The 2 gifts' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ADD_STROLLER })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Convertible stroller/ })).toHaveAttribute(
      'href',
      expect.stringContaining('/v1/public/item-sources/'),
    )
  })

  it('shows why we love a gift only when the creator says so', () => {
    renderList()

    expect(screen.getAllByText('Why we love it')).toHaveLength(1)
    expect(screen.getByText('Why we love it').closest('li')).toHaveTextContent('our favourite')
  })

  it('filters the gifts by category, with the count of each', async () => {
    renderList([
      { ...STROLLER, item: { ...STROLLER.item, categories: [buildCategory(BABY_ID, 'Baby')] } },
      { ...TEA_SET, item: { ...TEA_SET.item, categories: [buildCategory(KITCHEN_ID, 'Kitchen')] } },
    ])

    const filters = screen.getByRole('radiogroup', { name: 'Filter the gifts by category' })
    expect(within(filters).getByRole('radio', { name: 'All 2' })).toBeChecked()
    await userEvent.click(within(filters).getByRole('radio', { name: 'Kitchen 1' }))

    expect(screen.queryByRole('button', { name: ADD_STROLLER })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Stoneware/ })).toBeInTheDocument()
  })

  it('offers no filter when the gifts share one category', () => {
    renderList()

    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
  })

  it('keeps every gift in the page and reveals those after the eighth on demand', async () => {
    renderList(
      Array.from({ length: 10 }, (_, position) =>
        buildListItem({ id: `gift-${String(position)}`, name: `Gift ${String(position)}` }),
      ),
    )

    expect(screen.getAllByRole('button', { name: /^Add/ })).toHaveLength(10)
    const showOthers = screen.getByRole('button', { name: 'Show the other 2 gifts' })
    await userEvent.click(showOthers)
    expect(showOthers).not.toBeInTheDocument()
  })

  it('says so when the list has no gift, without the selection', () => {
    renderList([])

    expect(screen.getByText('No gifts yet')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: CHOOSE })).not.toBeInTheDocument()
  })

  it('opens the sign-up gate for a visitor and brings them back to the gift', async () => {
    renderList()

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
    renderList()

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
    renderList()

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
    renderList()

    expect(screen.queryByText('In my list')).not.toBeInTheDocument()
    expect(listsApi.fetchLists).not.toHaveBeenCalled()
    expect(listsApi.fetchListItems).not.toHaveBeenCalled()
  })

  it('selects every gift and adds them to the chosen list in one go', async () => {
    signIn()
    listsApi.addCatalogItemToList.mockResolvedValue(STROLLER)
    renderList()

    await userEvent.click(screen.getByRole('button', { name: CHOOSE }))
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
    renderList()

    await userEvent.click(screen.getByRole('button', { name: CHOOSE }))
    await userEvent.click(screen.getByRole('button', { name: 'Select all' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Add the 2' }))

    await waitFor(() => {
      expect(notifications.notifySuccess).toHaveBeenCalledWith(
        expect.objectContaining({ title: "1 gift added to Léa & Axel's wedding" }),
      )
    })
  })

  it('sends a visitor to sign up with the chosen gifts, then resumes the selection', async () => {
    renderList()

    await userEvent.click(screen.getByRole('button', { name: CHOOSE }))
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
    renderList()

    expect(screen.getByText('1 gift chosen')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Choose Convertible stroller' })).toBeChecked()
  })

  it('opens the sign-up gate for a visitor who wants to start from the list', async () => {
    renderList()

    await userEvent.click(screen.getByRole('button', { name: 'Start my list with these ideas' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fen%2Finspiration%2F${SLUG}%3Fstart%3D${WEDDING_LIST_ID}`,
    )
    expect(listsApi.duplicateList).not.toHaveBeenCalled()
  })

  it('copies the list under the chosen name, then opens the copy', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockResolvedValue(buildEditorList({ id: COPY_ID }))
    renderList()

    await userEvent.click(screen.getByRole('button', { name: 'Start my list with these ideas' }))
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
    renderList()

    await userEvent.click(screen.getByRole('button', { name: 'Start my list with these ideas' }))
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

  it('offers to start from the list again after signing in', async () => {
    session.state = 'active'
    navigation.search = `start=${WEDDING_LIST_ID}`
    renderList()

    expect(
      await screen.findByRole('dialog', { name: 'Start your list from this one?' }),
    ).toBeInTheDocument()
    expect(router.replace).toHaveBeenCalledWith(`/en/inspiration/${SLUG}`, { scroll: false })
  })

  it('says why the list could not be copied', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockRejectedValue(
      new ApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'slow', metadata: {} }),
    )
    renderList()

    await userEvent.click(screen.getByRole('button', { name: 'Start my list with these ideas' }))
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
