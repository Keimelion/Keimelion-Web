import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type {
  ListDetailParsed,
  ListItemDetailParsed,
  OccasionTypesListResponseParsed,
  ListsGetItemsResponseParsed,
  ListsListResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import type { DuplicateListInput } from '@/data-access/lists/lists.api'
import { IntlProvider } from 'react-intl'
import { TooltipProvider } from '@/components/ui/tooltip'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enMessages } from '@/lib/i18n/messages/en'
import {
  AXEL_ID,
  buildEditorList,
  buildListItem,
  buildPerson,
  buildEditorItems,
  buildSource,
  FIXTURE_DATE,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { createTestQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { ListEditor } from './components/list-editor'
import { getGivenProgress } from './given-progress'
import { EXTENSION_TIP_VISIBLE_MS } from './hooks/use-extension-tip'
import { useReorderItems } from './hooks/use-reorder-items'
import {
  applySortOrderUpdates,
  computeSortOrderUpdates,
  MAX_SORT_ORDER,
  SORT_ORDER_STEP,
} from './item-order'
import { getEditorRole } from './list-editor'
import { parseListId } from './list-editor.input-schemas'
import { countEditors, getListMembers, toOpenInvite } from '@/features/collaboration/list-members'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const listsApi = vi.hoisted(() => ({
  fetchList: vi.fn<(listId: string) => Promise<ListDetailParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
  updateList: vi.fn<(input: { listId: string }) => Promise<ListDetailParsed>>(),
  duplicateList: vi.fn<(input: DuplicateListInput) => Promise<ListDetailParsed>>(),
  setListVisibility: vi.fn<(input: { listId: string }) => Promise<ListDetailParsed>>(),
  fetchLists: vi.fn<() => Promise<ListsListResponseParsed>>(),
}))
const listItemsApi = vi.hoisted(() => ({
  updateListItemSortOrder:
    vi.fn<(listItemId: string, sortOrder: number) => Promise<ListItemDetailParsed>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn(), notifySuccess: vi.fn() }))

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => `/lists/${WEDDING_LIST_ID}`,
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/list-items/list-items.api', () => listItemsApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/lib/notify', () => notifications)

const TODAY = new Date(2026, 10, 17, 9, 30)
const CASSEROLE_ID = '10000000-0000-4000-8000-000000000001'
const PLATES_ID = '10000000-0000-4000-8000-000000000002'
const MONSTERA_ID = '10000000-0000-4000-8000-000000000003'
const TRIP_ID = '10000000-0000-4000-8000-000000000004'
const EXTENSION_TIP_SEEN_KEY = 'keimelion_extension_tip_seen'
const EXTENSION_TILE_DISMISSED_KEY = 'keimelion_extension_tile_dismissed'

const CASSEROLE = buildListItem({
  id: CASSEROLE_ID,
  name: 'Cast-iron casserole, 24 cm',
  sortOrder: 0,
  creatorNote: 'the red one!',
  itemStatus: 'reserved',
  quantityReservedTotal: 1,
  sources: [buildSource('95.00'), buildSource('89.00'), buildSource('92.00')],
})
const PLATES = buildListItem({
  id: PLATES_ID,
  name: 'Stoneware dinner plates',
  sortOrder: SORT_ORDER_STEP,
  quantityDesired: 6,
  quantityReservedTotal: 4,
  sources: [buildSource('24.00')],
})
const MONSTERA = buildListItem({
  id: MONSTERA_ID,
  name: 'Monstera deliciosa',
  sortOrder: SORT_ORDER_STEP * 2,
  sources: [buildSource('39.00'), buildSource('42.00')],
})
const TRIP = buildListItem({ id: TRIP_ID, name: 'A weekend in Lisbon' })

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
  cgvAcceptedAt: FIXTURE_DATE,
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: FIXTURE_DATE,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: FIXTURE_DATE,
  updatedAt: FIXTURE_DATE,
}

function renderEditor(): QueryClient {
  const queryClient = createTestQueryClient()
  render(
    <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ListEditor listId={WEDDING_LIST_ID} />
        </TooltipProvider>
      </QueryClientProvider>
    </IntlProvider>,
  )
  return queryClient
}

function itemsList(): HTMLElement {
  return screen.getByRole('list', { name: 'Gifts on this list' })
}

function itemNames(): string[] {
  return within(itemsList())
    .getAllByRole('listitem')
    .map((row) => within(row).getByText(/./, { selector: 'p.font-bold > button' }).textContent)
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['Date'] })
  vi.setSystemTime(TODAY)
  mockDesktopViewport(false)
  reducedMotionPreference.isReduced = true
  localStorage.clear()
  listsApi.fetchList.mockResolvedValue(buildEditorList())
  listsApi.fetchListItems.mockResolvedValue(buildEditorItems([CASSEROLE, PLATES, MONSTERA]))
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
})

afterEach(() => {
  navigation.search = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('computeSortOrderUpdates', () => {
  const first = { id: 'first', sortOrder: SORT_ORDER_STEP }
  const second = { id: 'second', sortOrder: SORT_ORDER_STEP * 2 }
  const third = { id: 'third', sortOrder: SORT_ORDER_STEP * 3 }

  it('moves only the dragged item between its new neighbours', () => {
    expect(computeSortOrderUpdates([first, third, second], 'third')).toEqual([
      { id: 'third', sortOrder: SORT_ORDER_STEP * 1.5 },
    ])
  })

  it('moves an item to the top or to the bottom with a single update', () => {
    expect(computeSortOrderUpdates([third, first, second], 'third')).toEqual([
      { id: 'third', sortOrder: SORT_ORDER_STEP / 2 },
    ])
    expect(computeSortOrderUpdates([second, third, first], 'first')).toEqual([
      { id: 'first', sortOrder: SORT_ORDER_STEP * 4 },
    ])
  })

  it('renumbers the list when there is no room left between the neighbours', () => {
    const tightItems = [
      { id: 'first', sortOrder: 0 },
      { id: 'moved', sortOrder: 5 },
      { id: 'second', sortOrder: 1 },
    ]
    expect(computeSortOrderUpdates(tightItems, 'moved')).toEqual([
      { id: 'first', sortOrder: SORT_ORDER_STEP },
      { id: 'moved', sortOrder: SORT_ORDER_STEP * 2 },
      { id: 'second', sortOrder: SORT_ORDER_STEP * 3 },
    ])
  })

  it('renumbers the list while some items have no sort order yet, skipping the unchanged ones', () => {
    const unsortedItems = [
      { id: 'moved', sortOrder: SORT_ORDER_STEP },
      { id: 'first', sortOrder: null },
      { id: 'second', sortOrder: null },
    ]
    expect(computeSortOrderUpdates(unsortedItems, 'moved')).toEqual([
      { id: 'first', sortOrder: SORT_ORDER_STEP * 2 },
      { id: 'second', sortOrder: SORT_ORDER_STEP * 3 },
    ])
  })

  it('never goes past the highest sort order the API accepts', () => {
    const longList = Array.from({ length: 40 }, (_item, position) => ({
      id: `item-${String(position)}`,
      sortOrder: null,
    }))
    const renumbered = computeSortOrderUpdates(longList, 'item-0')
    expect(renumbered).toHaveLength(40)
    expect(Math.max(...renumbered.map(({ sortOrder }) => sortOrder))).toBeLessThanOrEqual(
      MAX_SORT_ORDER,
    )

    const nearTheEnd = [
      { id: 'last', sortOrder: MAX_SORT_ORDER - 100 },
      { id: 'moved', sortOrder: 10 },
    ]
    const [movedToTheEnd] = computeSortOrderUpdates(nearTheEnd, 'moved')
    expect(movedToTheEnd?.sortOrder).toBeGreaterThan(MAX_SORT_ORDER - 100)
    expect(movedToTheEnd?.sortOrder).toBeLessThanOrEqual(MAX_SORT_ORDER)

    const atTheEnd = [
      { id: 'last', sortOrder: MAX_SORT_ORDER },
      { id: 'moved', sortOrder: 10 },
    ]
    expect(computeSortOrderUpdates(atTheEnd, 'moved')).toEqual([
      { id: 'last', sortOrder: SORT_ORDER_STEP },
      { id: 'moved', sortOrder: SORT_ORDER_STEP * 2 },
    ])
  })

  it('applies the updates without touching the other items', () => {
    expect(applySortOrderUpdates([first, second], [{ id: 'second', sortOrder: 7 }])).toEqual([
      first,
      { id: 'second', sortOrder: 7 },
    ])
  })
})

describe('getGivenProgress', () => {
  it('stays empty while nothing is given', () => {
    expect(getGivenProgress(MONSTERA)).toBeNull()
  })

  it('counts the given quantity, capped at the wanted one', () => {
    expect(getGivenProgress(PLATES)).toEqual({ given: 4, wanted: 6 })
    expect(getGivenProgress({ ...PLATES, quantityReservedTotal: 9 })).toEqual({
      given: 6,
      wanted: 6,
    })
    expect(getGivenProgress(CASSEROLE)).toEqual({ given: 1, wanted: 1 })
  })
})

describe('getEditorRole and getListMembers', () => {
  it('tells the owner from an editor', () => {
    expect(getEditorRole(buildEditorList(), LEA_ID)).toBe('owner')
    expect(getEditorRole(buildEditorList(), AXEL_ID)).toBe('editor')
  })

  it('gives no editor role to a viewer or to an editor whose invite is still pending', () => {
    const viewerList = buildEditorList({
      collaborators: [
        {
          inviteId: null,
          user: buildPerson(AXEL_ID, 'Axel'),
          invitedEmail: null,
          status: 'accepted',
          role: 'viewer',
          expiresAt: null,
        },
      ],
    })
    const pendingList = buildEditorList({
      collaborators: [
        {
          inviteId: null,
          user: buildPerson(AXEL_ID, 'Axel'),
          invitedEmail: null,
          status: 'pending',
          role: 'editor',
          expiresAt: null,
        },
      ],
    })
    expect(getEditorRole(viewerList, AXEL_ID)).toBeNull()
    expect(getEditorRole(pendingList, AXEL_ID)).toBeNull()
  })

  it('counts the owner and the accepted editors, never the viewers', () => {
    const list = buildEditorList({
      collaborators: [
        ...buildEditorList().collaborators,
        {
          inviteId: null,
          user: buildPerson(TRIP_ID, 'Camille'),
          invitedEmail: null,
          status: 'accepted',
          role: 'viewer',
          expiresAt: null,
        },
      ],
    })
    expect(countEditors(list)).toBe(2)
  })

  it('lists the owner, the editors, the pending and expired invites, never the declined ones', () => {
    const list = buildEditorList({
      collaborators: [
        {
          inviteId: null,
          user: buildPerson(LEA_ID, 'Léa'),
          invitedEmail: null,
          status: 'accepted',
          role: 'owner',
          expiresAt: null,
        },
        {
          inviteId: null,
          user: buildPerson(AXEL_ID, 'Axel'),
          invitedEmail: null,
          status: 'accepted',
          role: 'editor',
          expiresAt: null,
        },
        {
          inviteId: TRIP_ID,
          user: null,
          invitedEmail: 'camille@example.com',
          status: 'pending',
          role: 'editor',
          expiresAt: null,
        },
        {
          inviteId: PLATES_ID,
          user: null,
          invitedEmail: 'gone@example.com',
          status: 'declined',
          role: 'editor',
          expiresAt: null,
        },
        {
          inviteId: MONSTERA_ID,
          user: null,
          invitedEmail: 'late@example.com',
          status: 'expired',
          role: 'editor',
          expiresAt: null,
        },
      ],
    })

    expect(getListMembers(list).map(({ name, role, status }) => [name, role, status])).toEqual([
      ['Léa', 'owner', 'accepted'],
      ['Axel', 'editor', 'accepted'],
      ['camille@example.com', 'editor', 'pending'],
      ['late@example.com', 'editor', 'expired'],
    ])
  })

  it('names a pending invite linked to an account by the invited email, not the username', () => {
    const list = buildEditorList({
      collaborators: [
        {
          inviteId: TRIP_ID,
          user: buildPerson(AXEL_ID, 'Axel'),
          invitedEmail: 'axel.work@example.com',
          status: 'pending',
          role: 'editor',
          expiresAt: null,
        },
      ],
    })
    const pending = getListMembers(list).find(({ inviteId }) => inviteId === TRIP_ID)

    expect(pending === undefined ? null : toOpenInvite(pending)).toEqual({
      inviteId: TRIP_ID,
      email: 'axel.work@example.com',
    })
  })
})

describe('parseListId', () => {
  it('accepts a list id and rejects anything else', () => {
    expect(parseListId(WEDDING_LIST_ID)).toBe(WEDDING_LIST_ID)
    expect(parseListId('not-a-list')).toBeNull()
  })
})

describe('ListEditor', () => {
  it('shows the skeleton, then the header with the occasion, the countdown, the role and the people', async () => {
    renderEditor()

    expect(screen.getByRole('status')).toHaveTextContent('Loading your list')
    expect(
      await screen.findByRole('heading', { level: 1, name: "Léa & Axel's wedding" }),
    ).toBeInTheDocument()
    expect(screen.getByText('you · owner')).toBeInTheDocument()
    const kicker = screen.getByText('in 209 days', { exact: false })
    expect(kicker).toHaveTextContent(/^Wedding · /)
    expect(
      within(kicker).getByRole('button', { name: 'Monday, June 14, 2027' }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'People on this list' })).getAllByRole('listitem'),
    ).toHaveLength(2)
    expect(await screen.findByText('2 editors · 3 items')).toBeInTheDocument()
  })

  it('lands a just-created list in the editor, then drops the marker from the URL', async () => {
    navigation.search = `?created=${WEDDING_LIST_ID}`
    renderEditor()

    expect(
      await screen.findByRole('heading', { level: 1, name: "Léa & Axel's wedding" }),
    ).toBeInTheDocument()
    expect(router.replace).toHaveBeenCalledWith(`/lists/${WEDDING_LIST_ID}`, { scroll: false })
  })

  it('opens the list form prefilled from the menu settings, and saves', async () => {
    mockDesktopViewport(true)
    listsApi.updateList.mockResolvedValue({ ...buildEditorList(), title: 'Our wedding' })
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: 'More options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Occasion, tags and more' }))
    const form = await screen.findByRole('dialog', { name: 'Edit list' })
    const name = within(form).getByRole('textbox', { name: 'Name' })
    expect(name).toHaveValue("Léa & Axel's wedding")
    await user.clear(name)
    await user.type(name, 'Our wedding')
    await user.click(within(form).getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Edit list' })).not.toBeInTheDocument()
    })
    expect(notifications.notifySuccess).toHaveBeenCalledWith({ title: 'Changes saved' })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Our wedding' }),
    ).toBeInTheDocument()
  })

  it('edits the title in place, saves it on Enter and shows it at once', async () => {
    let resolveUpdate: (list: ListDetailParsed) => void = () => undefined
    listsApi.updateList.mockReturnValue(
      new Promise((resolve) => {
        resolveUpdate = resolve
      }),
    )
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: "Léa & Axel's wedding" }))
    const field = screen.getByRole('textbox', { name: 'Edit the name of the list' })
    await user.clear(field)
    await user.type(field, 'Our wedding{Enter}')

    expect(listsApi.updateList).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      changes: { title: 'Our wedding' },
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Our wedding' })).toBeInTheDocument()
    resolveUpdate({ ...buildEditorList(), title: 'Our wedding' })
    expect(await screen.findByRole('button', { name: 'Our wedding' })).toHaveFocus()
  })

  it('keeps the title and says why when it is emptied, and Escape gives up', async () => {
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: "Léa & Axel's wedding" }))
    const field = screen.getByRole('textbox', { name: 'Edit the name of the list' })
    await user.clear(field)
    await user.keyboard('{Enter}')

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    await user.keyboard('{Escape}')
    expect(
      screen.getByRole('heading', { level: 1, name: "Léa & Axel's wedding" }),
    ).toBeInTheDocument()
    expect(listsApi.updateList).not.toHaveBeenCalled()
  })

  it('puts the title back and says so when saving it fails', async () => {
    listsApi.updateList.mockRejectedValue(new Error('boom'))
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: "Léa & Axel's wedding" }))
    const field = screen.getByRole('textbox', { name: 'Edit the name of the list' })
    await user.clear(field)
    await user.type(field, 'Our wedding{Enter}')

    expect(
      await screen.findByRole('heading', { level: 1, name: "Léa & Axel's wedding" }),
    ).toBeInTheDocument()
    expect(notifications.notifyError).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Your change wasn't saved" }),
    )
  })

  it('asks before making the list public, and leaves it private on cancel', async () => {
    listsApi.setListVisibility.mockResolvedValue(buildEditorList({ visibility: 'public' }))
    const user = userEvent.setup()
    renderEditor()

    const visibility = await screen.findByRole('switch', { name: 'Public' })
    expect(visibility).not.toBeChecked()
    await user.click(visibility)
    const dialog = await screen.findByRole('alertdialog', { name: 'Make the list public?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(listsApi.setListVisibility).not.toHaveBeenCalled()

    await user.click(visibility)
    await user.click(
      within(await screen.findByRole('alertdialog', { name: 'Make the list public?' })).getByRole(
        'button',
        { name: 'Make it public' },
      ),
    )
    expect(listsApi.setListVisibility).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      visibility: 'public',
    })
  })

  it('keeps the visibility as a tag for an editor', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({ ...LEA, id: AXEL_ID, username: 'Axel' })
    renderEditor()

    await screen.findByText('you · editor')
    expect(screen.queryByRole('switch', { name: 'Public' })).not.toBeInTheDocument()
  })

  it('offers edit, shop and remove shortcuts on each row, and asks before removing', async () => {
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: 'Remove Monstera deliciosa' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Remove Monstera deliciosa?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(itemNames()).toContain('Monstera deliciosa')

    await user.click(screen.getByRole('button', { name: 'Edit Monstera deliciosa' }))
    expect(await screen.findByRole('dialog', { name: 'Monstera deliciosa' })).toBeInTheDocument()
  })

  it('names an editor as such', async () => {
    usersApi.fetchCurrentUser.mockResolvedValue({ ...LEA, id: AXEL_ID, username: 'Axel' })
    renderEditor()

    expect(await screen.findByText('you · editor')).toBeInTheDocument()
  })

  it('lists every item with its cheapest price, shops, quantity and note, in order', async () => {
    renderEditor()

    await screen.findByRole('list', { name: 'Gifts on this list' })
    expect(itemNames()).toEqual([
      'Cast-iron casserole, 24 cm',
      'Stoneware dinner plates',
      'Monstera deliciosa',
    ])
    expect(screen.getByText('€89 · 3 shops · ×1')).toBeInTheDocument()
    expect(screen.getByText('€24 · 1 shop · ×6')).toBeInTheDocument()
    expect(screen.getByText('the red one!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Move Monstera deliciosa' })).toBeInTheDocument()
  })

  it('hides what has been given until the toggle reveals it, never who', async () => {
    const user = userEvent.setup()
    renderEditor()

    const toggle = await screen.findByRole('switch', { name: /Show what's been given/ })
    expect(toggle).not.toBeChecked()
    expect(screen.queryByText('given')).not.toBeInTheDocument()
    expect(screen.queryByText('4 of 6 given')).not.toBeInTheDocument()

    await user.click(toggle)

    expect(screen.getAllByText('given').length).toBeGreaterThan(0)
    expect(screen.getAllByText('4 of 6 given').length).toBeGreaterThan(0)
  })

  it('previews the guest page with inactive Reserve buttons and every gift available', async () => {
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('switch', { name: /Show what's been given/ }))
    await user.click(screen.getByRole('tab', { name: 'Guest view' }))

    expect(screen.getByText(/Exactly what your guests see/)).toBeInTheDocument()
    expect(screen.getByText("we're getting married!")).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Gifts reserved' })).toHaveAttribute(
      'aria-valuetext',
      '0 of 3 reserved',
    )
    const reserveButtons = screen.getAllByRole('button', { name: /^Reserve/ })
    expect(reserveButtons).toHaveLength(3)
    reserveButtons.forEach((button) => {
      expect(button).toBeDisabled()
    })
    expect(screen.queryByText('given')).not.toBeInTheDocument()
    expect(screen.queryByText(/of 6 given/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Move/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Edit' }))
    expect(await screen.findByRole('list', { name: 'Gifts on this list' })).toBeInTheDocument()
  })

  it('opens the add flow from the floating button', async () => {
    const user = userEvent.setup()
    renderEditor()

    await screen.findByRole('list', { name: 'Gifts on this list' })
    const [floatingButton] = screen.getAllByRole('button', { name: 'Add a gift' })
    if (floatingButton === undefined) throw new Error('No Add a gift button')
    await user.click(floatingButton)

    expect(await screen.findByRole('dialog', { name: 'Add a gift' })).toBeInTheDocument()
  })

  it('invites the first wish on an empty list', async () => {
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([]))
    renderEditor()

    expect(
      await screen.findByRole('heading', { name: 'Your list is waiting for its first wish' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Add a gift' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Add it by hand' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Need ideas? Browse gifts' })).toHaveAttribute(
      'href',
      '/browse',
    )
    expect(screen.queryByRole('switch', { name: /Show what's been given/ })).not.toBeInTheDocument()
  })

  it('promotes the extension on an empty list on desktop until it is dismissed', async () => {
    const user = userEvent.setup()
    mockDesktopViewport(true)
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([]))
    renderEditor()

    expect(
      await screen.findByRole('heading', { name: 'Add gifts from any shop in one click' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get the extension' })).toHaveAttribute(
      'href',
      '/extension',
    )

    await user.click(screen.getByRole('button', { name: "Don't show again" }))

    expect(
      await screen.findByRole('heading', { name: 'Your list is waiting for its first wish' }),
    ).toBeInTheDocument()
    expect(localStorage.getItem(EXTENSION_TILE_DISMISSED_KEY)).toBe('true')
  })

  it('shows the extension tip once, on desktop, after an item added by hand arrives', async () => {
    const user = userEvent.setup()
    mockDesktopViewport(true)
    const queryClient = renderEditor()
    await screen.findByRole('list', { name: 'Gifts on this list' })
    expect(screen.queryByText(/Next time, add it in one click/)).not.toBeInTheDocument()

    act(() => {
      queryClient.setQueryData(
        buildListItemsQueryKey(WEDDING_LIST_ID),
        buildEditorItems([CASSEROLE, PLATES, MONSTERA, TRIP]),
      )
    })

    expect(
      await screen.findByText('Next time, add it in one click from the shop.'),
    ).toBeInTheDocument()
    expect(screen.getByText('A weekend in Lisbon')).toBeInTheDocument()
    expect(localStorage.getItem(EXTENSION_TIP_SEEN_KEY)).toBe('true')
    expect(EXTENSION_TIP_VISIBLE_MS).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Not now' }))
    await waitFor(() => {
      expect(screen.queryByText(/Next time, add it in one click/)).not.toBeInTheDocument()
    })
  })

  it('never shows the extension tip again once it has been seen', async () => {
    mockDesktopViewport(true)
    localStorage.setItem(EXTENSION_TIP_SEEN_KEY, 'true')
    const queryClient = renderEditor()
    await screen.findByRole('list', { name: 'Gifts on this list' })

    act(() => {
      queryClient.setQueryData(
        buildListItemsQueryKey(WEDDING_LIST_ID),
        buildEditorItems([CASSEROLE, PLATES, MONSTERA, TRIP]),
      )
    })

    expect(await screen.findByText('A weekend in Lisbon')).toBeInTheDocument()
    expect(screen.queryByText(/Next time, add it in one click/)).not.toBeInTheDocument()
  })

  it('tells a missing list apart from a list that is not shared with the user', async () => {
    listsApi.fetchList.mockRejectedValueOnce(
      new ApiError({ status: 404, code: 'NOT_FOUND', message: 'nope', metadata: {} }),
    )
    renderEditor()

    expect(await screen.findByRole('heading', { name: "This list can't be found" })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Back to my lists' })).toHaveAttribute('href', '/lists')
  })

  it('explains that the list is not open to the user on a 403', async () => {
    listsApi.fetchList.mockRejectedValueOnce(
      new ApiError({ status: 403, code: 'FORBIDDEN', message: 'nope', metadata: {} }),
    )
    renderEditor()

    expect(
      await screen.findByRole('heading', { name: "This list isn't open to you" }),
    ).toBeVisible()
  })

  it('reassures on a connection error, then Try again loads the list', async () => {
    const user = userEvent.setup()
    listsApi.fetchList.mockRejectedValueOnce(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    renderEditor()

    expect(
      await screen.findByText(/Your items are safe, it's only the connection/),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: "Léa & Axel's wedding" }),
    ).toBeInTheDocument()
  })

  it('keeps the header when only the items fail to load', async () => {
    listsApi.fetchListItems.mockRejectedValueOnce(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderEditor()

    expect(
      await screen.findByRole('heading', { name: 'The items got lost on the way' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: "Léa & Axel's wedding" })).toBeVisible()
    expect(screen.getByText(/try again in a moment/)).toBeInTheDocument()
  })
})

describe('List "…" menu', () => {
  const COPY_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
  const COPY_TITLE = "Léa & Axel's wedding (copy)"

  function rejectWith(status: number, code: string): void {
    listsApi.duplicateList.mockRejectedValueOnce(
      new ApiError({ status, code, message: 'nope', metadata: {} }),
    )
  }

  async function openDuplicateDialog(): Promise<HTMLElement> {
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'More options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Duplicate' }))
    return screen.findByRole('dialog', { name: 'Duplicate this list' })
  }

  beforeEach(() => {
    listsApi.fetchLists.mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 1, total: 2, totalPages: 2 },
    })
    listsApi.duplicateList.mockImplementation(({ title }) =>
      Promise.resolve(buildEditorList({ id: COPY_ID, title: title ?? COPY_TITLE })),
    )
  })

  it('offers the settings and Duplicate to the owner, without Leave, and ends with Send feedback', async () => {
    mockDesktopViewport(true)
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: 'More options' }))

    const items = await screen.findAllByRole('menuitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Occasion, tags and more',
      'Duplicate',
      'Send feedback',
    ])
  })

  it('keeps the same menu on a phone, where the settings open the list form', async () => {
    const user = userEvent.setup()
    renderEditor()

    await user.click(await screen.findByRole('button', { name: 'More options' }))
    const items = await screen.findAllByRole('menuitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Occasion, tags and more',
      'Duplicate',
      'Send feedback',
    ])
    await user.click(screen.getByRole('menuitem', { name: 'Occasion, tags and more' }))

    expect(await screen.findByRole('dialog', { name: 'Edit list' })).toBeInTheDocument()
  })

  it('duplicates the list under the suggested name, then opens the copy', async () => {
    const user = userEvent.setup()
    renderEditor()

    const dialog = await openDuplicateDialog()
    expect(within(dialog).getByRole('textbox', { name: 'Name of the copy' })).toHaveValue(
      COPY_TITLE,
    )
    await user.click(within(dialog).getByRole('button', { name: 'Duplicate' }))

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${COPY_ID}?created=${COPY_ID}`)
    })
    expect(listsApi.duplicateList).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      title: COPY_TITLE,
    })
    expect(notifications.notifySuccess).toHaveBeenCalledWith({
      title: `“${COPY_TITLE}” is ready in your lists`,
    })
  })

  it('sends the name the owner typed, and asks for one when it is empty', async () => {
    const user = userEvent.setup()
    renderEditor()

    const dialog = await openDuplicateDialog()
    const name = within(dialog).getByRole('textbox', { name: 'Name of the copy' })
    await user.clear(name)
    await user.click(within(dialog).getByRole('button', { name: 'Duplicate' }))
    expect(await within(dialog).findByText('Give your list a name.')).toBeInTheDocument()
    expect(listsApi.duplicateList).not.toHaveBeenCalled()

    await user.type(name, '  Ben turns 7  ')
    await user.click(within(dialog).getByRole('button', { name: 'Duplicate' }))

    await waitFor(() => {
      expect(listsApi.duplicateList).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        title: 'Ben turns 7',
      })
    })
  })

  it.each([
    [404, 'NOT_FOUND', "This list is no longer available, so it can't be copied."],
    [
      429,
      'RATE_LIMIT_EXCEEDED',
      "You've made several copies in a row. Wait a minute, then try again.",
    ],
    [500, 'INTERNAL_ERROR', 'Something went wrong on our side. Try again in a moment.'],
  ])('explains a %i %s in the dialog and keeps it open', async (status, code, message) => {
    const user = userEvent.setup()
    rejectWith(status, code)
    renderEditor()

    const dialog = await openDuplicateDialog()
    await user.click(within(dialog).getByRole('button', { name: 'Duplicate' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(message)
    expect(router.push).not.toHaveBeenCalled()
  })

  it('lets an editor duplicate the list or leave it', async () => {
    const user = userEvent.setup()
    usersApi.fetchCurrentUser.mockResolvedValue({ ...LEA, id: AXEL_ID, username: 'Axel' })
    renderEditor()

    await user.click(await screen.findByRole('button', { name: 'More options' }))
    const items = await screen.findAllByRole('menuitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Occasion, tags and more',
      'Duplicate',
      'Leave this list',
      'Send feedback',
    ])
    await user.click(screen.getByRole('menuitem', { name: 'Leave this list' }))

    expect(
      await screen.findByRole('alertdialog', { name: "Leave “Léa & Axel's wedding”?" }),
    ).toBeInTheDocument()
  })
})

describe('useReorderItems', () => {
  function renderReorder(): {
    queryClient: QueryClient
    reorder: ReturnType<typeof useReorderItems>
  } {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
    })
    queryClient.setQueryData(
      buildListItemsQueryKey(WEDDING_LIST_ID),
      buildEditorItems([CASSEROLE, PLATES, MONSTERA]),
    )
    const { result } = renderHook(() => useReorderItems(WEDDING_LIST_ID), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    })
    return { queryClient, reorder: result.current }
  }

  function cachedOrder(queryClient: QueryClient): string[] {
    return (
      queryClient
        .getQueryData<EditorItems>(buildListItemsQueryKey(WEDDING_LIST_ID))
        ?.items.map(({ id }) => id) ?? []
    )
  }

  it('saves the moved item only and shows the new order at once', async () => {
    listItemsApi.updateListItemSortOrder.mockResolvedValue({} as ListItemDetailParsed)
    const { queryClient, reorder } = renderReorder()

    act(() => {
      reorder.reorderItems([CASSEROLE, MONSTERA, PLATES], MONSTERA_ID)
    })

    await waitFor(() => {
      expect(listItemsApi.updateListItemSortOrder).toHaveBeenCalledWith(
        MONSTERA_ID,
        SORT_ORDER_STEP / 2,
      )
    })
    expect(listItemsApi.updateListItemSortOrder).toHaveBeenCalledTimes(1)
    expect(cachedOrder(queryClient)).toEqual([CASSEROLE_ID, MONSTERA_ID, PLATES_ID])
  })

  it('puts the previous order back and says so when saving fails', async () => {
    listItemsApi.updateListItemSortOrder.mockRejectedValue(new Error('boom'))
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([CASSEROLE, PLATES, MONSTERA]))
    const { queryClient, reorder } = renderReorder()

    act(() => {
      reorder.reorderItems([MONSTERA, CASSEROLE, PLATES], MONSTERA_ID)
    })

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't save the new order. Please try again.",
      })
    })
    await waitFor(() => {
      expect(cachedOrder(queryClient)).toEqual([CASSEROLE_ID, PLATES_ID, MONSTERA_ID])
    })
  })
})
