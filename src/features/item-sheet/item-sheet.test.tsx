import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type {
  ListDetailParsed,
  ListItemDetailParsed,
  ListItemsUpdateRequestInput,
  OccasionTypesListResponseParsed,
  ListsGetItemsResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import type { ReactNode } from 'react'
import { IntlProvider } from 'react-intl'
import { TooltipProvider } from '@/components/ui/tooltip'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { ListEditor } from '@/features/list-editor/components/list-editor'
import type { PublicListItem } from '@/features/public-list/public-list'
import { enMessages } from '@/lib/i18n/messages/en'
import type * as NotifyWithUndoModule from '@/lib/notify-with-undo'
import {
  buildCategory,
  buildEditorList,
  buildListItem,
  buildEditorItems,
  buildShopSource,
  buildSource,
  FIXTURE_DATE,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { createTestQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { useRemoveListItem, useVisibleListItems } from './hooks/use-remove-list-item'
import { useUpdateListItem } from './hooks/use-update-list-item'
import {
  buildGiftFormDefaults,
  GiftFormModes,
  toListItemChanges,
} from '@/features/add-gift/add-gift'
import { giftFormInputSchema } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useEditedItem } from './hooks/use-edited-item'
import { applyListItemChanges, findShopUrl, listWhereToBuy, resolveItemErrorId } from './item-sheet'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const listsApi = vi.hoisted(() => ({
  fetchList: vi.fn<(listId: string) => Promise<ListDetailParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
}))
const listItemsApi = vi.hoisted(() => ({
  updateListItem:
    vi.fn<
      (listItemId: string, input: ListItemsUpdateRequestInput) => Promise<ListItemDetailParsed>
    >(),
  updateListItemSortOrder:
    vi.fn<(listItemId: string, sortOrder: number) => Promise<ListItemDetailParsed>>(),
  deleteListItem: vi.fn<(listItemId: string) => Promise<void>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn(), notifySuccess: vi.fn() }))

interface UndoToast {
  message: string
  onCommit: () => void
  onUndo: () => void
}

const undoToasts = vi.hoisted(() => ({ notifyWithUndo: vi.fn<(toast: UndoToast) => void>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => `/lists/${WEDDING_LIST_ID}`,
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/list-items/list-items.api', () => listItemsApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/lib/notify', () => notifications)
vi.mock('@/lib/notify-with-undo', async (importOriginal) => ({
  ...(await importOriginal<typeof NotifyWithUndoModule>()),
  ...undoToasts,
}))

const CASSEROLE_ID = '10000000-0000-4000-8000-000000000001'
const PLATES_ID = '10000000-0000-4000-8000-000000000002'
const CANDLES_ID = '10000000-0000-4000-8000-000000000003'
const KITCHEN_ID = '40000000-0000-4000-8000-000000000001'

const CASSEROLE: PublicListItem = {
  ...buildListItem({
    id: CASSEROLE_ID,
    name: 'Cast-iron casserole, 24 cm',
    sortOrder: 0,
    creatorNote: 'the red one!',
    sources: [
      { ...buildShopSource('95.00'), shop: shop('La Grande Cuisine') },
      { ...buildShopSource('89.00'), shop: shop('Atelier Cuisine') },
      { ...buildShopSource(null), shop: shop('Marché du coin') },
      { ...buildShopSource('92.00'), shop: shop('Maison Fonte') },
    ],
    categories: [buildCategory(KITCHEN_ID, 'Kitchen')],
  }),
}
const PLATES = buildListItem({
  id: PLATES_ID,
  name: 'Stoneware dinner plates',
  sortOrder: 1024,
  quantityDesired: 6,
  sources: [buildSource('24.00')],
})
const CANDLES = buildListItem({
  id: CANDLES_ID,
  name: 'Beeswax candles',
  sortOrder: 2048,
  sources: [
    { ...buildShopSource('28.00'), id: 'candles-atelier', shop: shop('Atelier Cire') },
    { ...buildShopSource('30.00'), id: 'candles-ruche', shop: shop('La Ruche') },
  ],
})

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

function shop(name: string): NonNullable<PublicListItem['item']['sources'][number]['shop']> {
  return {
    id: crypto.randomUUID(),
    slug: name.toLowerCase(),
    name,
    domain: null,
    logoUrl: null,
    isAffiliated: false,
  }
}

function savedListItem(listItem: PublicListItem): ListItemDetailParsed {
  return {
    id: listItem.id,
    listId: listItem.listId,
    itemId: listItem.itemId,
    quantityDesired: listItem.quantityDesired,
    quantityReservedTotal: listItem.quantityReservedTotal,
    itemStatus: listItem.itemStatus,
    sortOrder: listItem.sortOrder,
    creatorNote: listItem.creatorNote,
    customName: listItem.customName,
    customUrl: listItem.customUrl,
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
  }
}

function editedValues(overrides: Partial<GiftFormValues>): GiftFormOutput {
  return giftFormInputSchema.parse({
    ...buildGiftFormDefaults(
      { type: GiftFormModes.EDIT, listItem: CASSEROLE, onRemove: vi.fn() },
      'EUR',
    ),
    creatorNote: '',
    ...overrides,
  })
}

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: 'failed', metadata: {} })
}

function deferred<TValue>(): {
  promise: Promise<TValue>
  resolve: (value: TValue) => void
  reject: (error: unknown) => void
} {
  const handlers: { resolve: (value: TValue) => void; reject: (error: unknown) => void } = {
    resolve: () => undefined,
    reject: () => undefined,
  }
  const promise = new Promise<TValue>((resolve, reject) => {
    handlers.resolve = resolve
    handlers.reject = reject
  })
  return { promise, ...handlers }
}

function wrapperFor(queryClient: QueryClient): (props: { children: ReactNode }) => ReactNode {
  return function Wrapper({ children }: { children: ReactNode }): React.JSX.Element {
    return (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>{children}</TooltipProvider>
        </QueryClientProvider>
      </IntlProvider>
    )
  }
}

function seededQueryClient(items: PublicListItem[]): QueryClient {
  const queryClient = createTestQueryClient()
  queryClient.setQueryDefaults(buildListItemsQueryKey(WEDDING_LIST_ID), { gcTime: Infinity })
  queryClient.setQueryData(buildListItemsQueryKey(WEDDING_LIST_ID), buildEditorItems(items))
  return queryClient
}

function cachedItems(queryClient: QueryClient): readonly PublicListItem[] | undefined {
  return queryClient.getQueryData<EditorItems>(buildListItemsQueryKey(WEDDING_LIST_ID))?.items
}

function renderEditor(): QueryClient {
  const queryClient = createTestQueryClient()
  render(<ListEditor listId={WEDDING_LIST_ID} />, { wrapper: wrapperFor(queryClient) })
  return queryClient
}

function itemsList(): HTMLElement {
  return screen.getByRole('list', { name: 'Gifts on this list' })
}

async function waitForUndoToast(): Promise<UndoToast> {
  await waitFor(() => {
    expect(undoToasts.notifyWithUndo).toHaveBeenCalled()
  })
  return lastUndoToast()
}

function lastUndoToast(): UndoToast {
  const toast = undoToasts.notifyWithUndo.mock.lastCall?.[0]
  if (toast === undefined) throw new Error('No undo toast shown')
  return toast
}

async function openEditDialog(name: string): Promise<HTMLElement> {
  const user = userEvent.setup()
  await screen.findByRole('list', { name: 'Gifts on this list' })
  await user.click(within(itemsList()).getByRole('button', { name }))
  return screen.findByRole('dialog', { name: 'Edit the gift', description: name })
}

beforeEach(() => {
  mockDesktopViewport(false)
  reducedMotionPreference.isReduced = true
  localStorage.clear()
  listsApi.fetchList.mockResolvedValue(buildEditorList())
  listsApi.fetchListItems.mockResolvedValue(buildEditorItems([CASSEROLE, PLATES, CANDLES]))
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
  listItemsApi.deleteListItem.mockResolvedValue(undefined)
})

afterEach(() => {
  reducedMotionPreference.isReduced = false
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('item sheet helpers', () => {
  it('sorts the shops cheapest first, shops without a price last', () => {
    expect(listWhereToBuy(CASSEROLE).map(({ shopName }) => shopName)).toEqual([
      'Atelier Cuisine',
      'Maison Fonte',
      'La Grande Cuisine',
      'Marché du coin',
    ])
  })

  it('keeps the catalog name when the name is unchanged, and clears an empty note or link', () => {
    expect(
      toListItemChanges(editedValues({ quantityDesired: 2, creatorNote: '' }), CASSEROLE),
    ).toEqual({ customName: null, quantityDesired: 2, creatorNote: null, customUrl: null })
    expect(
      toListItemChanges(
        editedValues({
          name: 'Red casserole',
          creatorNote: 'for Sunday',
          sourceUrl: 'shop.example/red',
        }),
        CASSEROLE,
      ),
    ).toEqual({
      customName: 'Red casserole',
      quantityDesired: 1,
      creatorNote: 'for Sunday',
      customUrl: 'https://shop.example/red',
    })
  })

  it('fills the edit form from the list item, its own link included', () => {
    expect(
      buildGiftFormDefaults(
        {
          type: GiftFormModes.EDIT,
          listItem: { ...PLATES, customUrl: 'https://shop.example/plates' },
          onRemove: vi.fn(),
        },
        'EUR',
      ),
    ).toMatchObject({
      name: 'Stoneware dinner plates',
      quantityDesired: 6,
      creatorNote: '',
      sourceUrl: 'https://shop.example/plates',
    })
  })

  it('opens the owner link first, else the cheapest shop with a link', () => {
    expect(findShopUrl({ ...CASSEROLE, customUrl: 'https://shop.example/red' })).toBe(
      'https://shop.example/red',
    )
    expect(findShopUrl(CASSEROLE)).toBe(
      listWhereToBuy(CASSEROLE).find(({ url }) => url !== null)?.url ?? null,
    )
    expect(findShopUrl({ ...PLATES, item: { ...PLATES.item, sources: [] } })).toBeNull()
  })

  it('applies only the changed fields and falls back to the catalog name', () => {
    const renamed = applyListItemChanges(CASSEROLE, { customName: 'Red casserole' })
    expect(renamed).toMatchObject({ name: 'Red casserole', creatorNote: 'the red one!' })
    expect(applyListItemChanges(renamed, { customName: null }).name).toBe(CASSEROLE.item.name)
  })

  it('names each failure instead of a generic error', () => {
    expect(resolveItemErrorId(apiError(404, ErrorCode.NOT_FOUND))).toBe(
      'item_sheet.errors.not_found',
    )
    expect(resolveItemErrorId(apiError(403, ErrorCode.FORBIDDEN))).toBe(
      'item_sheet.errors.forbidden',
    )
    expect(resolveItemErrorId(apiError(0, ClientErrorCode.NETWORK_ERROR))).toBe(
      'item_sheet.errors.connection',
    )
    expect(resolveItemErrorId(new Error('boom'))).toBe('item_sheet.errors.unexpected')
  })
})

describe('useUpdateListItem', () => {
  it('shows the change at once, then refreshes the list from the API', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    const save = deferred<ListItemDetailParsed>()
    listItemsApi.updateListItem.mockReturnValue(save.promise)
    const { result } = renderHook(() => useUpdateListItem(WEDDING_LIST_ID), {
      wrapper: wrapperFor(queryClient),
    })

    act(() => {
      result.current.mutate({ listItem: PLATES, changes: { quantityDesired: 8 } })
    })

    await waitFor(() => {
      expect(cachedItems(queryClient)?.[1]?.quantityDesired).toBe(8)
    })
    expect(listItemsApi.updateListItem).toHaveBeenCalledWith(PLATES_ID, { quantityDesired: 8 })
    save.resolve(savedListItem({ ...PLATES, quantityDesired: 8 }))
    await waitFor(() => {
      expect(
        queryClient.getQueryState(buildListItemsQueryKey(WEDDING_LIST_ID))?.isInvalidated,
      ).toBe(true)
    })
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('rolls the change back and says why when the save fails', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    const save = deferred<ListItemDetailParsed>()
    listItemsApi.updateListItem.mockReturnValue(save.promise)
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([CASSEROLE, PLATES]))
    const { result } = renderHook(() => useUpdateListItem(WEDDING_LIST_ID), {
      wrapper: wrapperFor(queryClient),
    })

    act(() => {
      result.current.mutate({ listItem: CASSEROLE, changes: { customName: 'Red casserole' } })
    })
    await waitFor(() => {
      expect(cachedItems(queryClient)?.[0]?.name).toBe('Red casserole')
    })
    save.reject(apiError(403, ErrorCode.FORBIDDEN))

    await waitFor(() => {
      expect(cachedItems(queryClient)?.[0]?.name).toBe('Cast-iron casserole, 24 cm')
    })
    expect(notifications.notifyError).toHaveBeenCalledWith({
      title: "Your changes to Cast-iron casserole, 24 cm weren't saved",
      description: 'You can no longer edit this list.',
    })
  })

  it('rolls back only the edited gift, keeping a gift removed meanwhile out of the list', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    const save = deferred<ListItemDetailParsed>()
    listItemsApi.updateListItem.mockReturnValue(save.promise)
    listsApi.fetchListItems.mockReturnValue(new Promise(() => undefined))
    const { result } = renderHook(() => useUpdateListItem(WEDDING_LIST_ID), {
      wrapper: wrapperFor(queryClient),
    })

    act(() => {
      result.current.mutate({ listItem: CASSEROLE, changes: { customName: 'Red casserole' } })
    })
    await waitFor(() => {
      expect(cachedItems(queryClient)?.[0]?.name).toBe('Red casserole')
    })
    queryClient.setQueryData<EditorItems>(buildListItemsQueryKey(WEDDING_LIST_ID), (list) =>
      list === undefined
        ? list
        : { ...list, items: list.items.filter(({ id }) => id !== PLATES_ID) },
    )
    save.reject(apiError(403, ErrorCode.FORBIDDEN))

    await waitFor(() => {
      expect(cachedItems(queryClient)?.[0]?.name).toBe('Cast-iron casserole, 24 cm')
    })
    expect(cachedItems(queryClient)?.map(({ id }) => id)).toEqual([CASSEROLE.id])
  })
})

describe('useRemoveListItem', () => {
  function renderRemoval(queryClient: QueryClient): {
    current: {
      remove: (listItem: PublicListItem) => void
      visibleItems: readonly PublicListItem[] | undefined
    }
  } {
    const { result } = renderHook(
      () => ({
        remove: useRemoveListItem(WEDDING_LIST_ID),
        visibleItems: useVisibleListItems(WEDDING_LIST_ID, cachedItems(queryClient)),
      }),
      { wrapper: wrapperFor(queryClient) },
    )
    return result
  }

  it('hides the gift at once and deletes it only once the undo window is over', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([PLATES]))
    const result = renderRemoval(queryClient)

    act(() => {
      result.current.remove(CASSEROLE)
    })

    await waitFor(() => {
      expect(result.current.visibleItems?.map(({ id }) => id)).toEqual([PLATES_ID])
    })
    const toast = await waitForUndoToast()
    expect(toast.message).toBe('Cast-iron casserole, 24 cm removed from the list')
    expect(listItemsApi.deleteListItem).not.toHaveBeenCalled()

    act(() => {
      toast.onCommit()
    })

    await waitFor(() => {
      expect(listItemsApi.deleteListItem).toHaveBeenCalledWith(CASSEROLE_ID)
    })
    await waitFor(() => {
      expect(cachedItems(queryClient)?.map(({ id }) => id)).toEqual([PLATES_ID])
    })
  })

  it('brings the gift back without calling the API on Undo', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    const result = renderRemoval(queryClient)

    act(() => {
      result.current.remove(CASSEROLE)
    })
    await waitFor(() => {
      expect(result.current.visibleItems).toHaveLength(1)
    })
    const toast = await waitForUndoToast()
    act(() => {
      toast.onUndo()
    })

    await waitFor(() => {
      expect(result.current.visibleItems).toHaveLength(2)
    })
    expect(listItemsApi.deleteListItem).not.toHaveBeenCalled()
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('brings the gift back with a targeted message when the delete fails', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    listItemsApi.deleteListItem.mockRejectedValue(apiError(0, ClientErrorCode.NETWORK_ERROR))
    const result = renderRemoval(queryClient)

    act(() => {
      result.current.remove(CASSEROLE)
    })
    const toast = await waitForUndoToast()
    act(() => {
      toast.onCommit()
    })

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "Cast-iron casserole, 24 cm wasn't removed",
        description: "We couldn't reach Keimêlion. Check your connection and try again.",
      })
    })
    expect(result.current.visibleItems).toHaveLength(2)
  })

  it('treats a gift already gone from the list as removed', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    listItemsApi.deleteListItem.mockRejectedValue(apiError(404, ErrorCode.NOT_FOUND))
    listsApi.fetchListItems.mockResolvedValue(buildEditorItems([PLATES]))
    const result = renderRemoval(queryClient)

    act(() => {
      result.current.remove(CASSEROLE)
    })
    const toast = await waitForUndoToast()
    act(() => {
      toast.onCommit()
    })

    await waitFor(() => {
      expect(cachedItems(queryClient)?.map(({ id }) => id)).toEqual([PLATES_ID])
    })
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('ignores a second removal of the same gift during the undo window', async () => {
    const queryClient = seededQueryClient([CASSEROLE, PLATES])
    const result = renderRemoval(queryClient)

    act(() => {
      result.current.remove(CASSEROLE)
    })
    await waitForUndoToast()
    act(() => {
      result.current.remove(CASSEROLE)
    })

    await waitFor(() => {
      expect(result.current.visibleItems).toHaveLength(1)
    })
    expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(1)
  })
})

describe('useEditedItem', () => {
  it('edits a gift by id and lets go of it once it leaves the list', () => {
    const { result, rerender } = renderHook(({ items }) => useEditedItem(items), {
      initialProps: { items: [CASSEROLE, PLATES] as readonly PublicListItem[] },
    })

    act(() => {
      result.current.edit(PLATES_ID)
    })
    expect(result.current.editedItem?.name).toBe('Stoneware dinner plates')
    rerender({ items: [CASSEROLE] })
    expect(result.current.editedItem).toBeNull()
  })
})

describe('Editing a gift from the editor', () => {
  it('opens on a tap with the fields and the shops cheapest first', async () => {
    renderEditor()

    const dialog = await openEditDialog('Cast-iron casserole, 24 cm')

    expect(within(dialog).getByRole('textbox', { name: /Name/ })).toHaveValue(
      'Cast-iron casserole, 24 cm',
    )
    expect(within(dialog).getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue(1)
    expect(within(dialog).getByRole('textbox', { name: /Note for your guests/ })).toHaveValue(
      'the red one!',
    )
    const shops = within(dialog).getAllByRole('link', { name: /opens the shop in a new tab/ })
    expect(shops.map((link) => link.textContent)).toEqual([
      expect.stringContaining('Atelier Cuisine'),
      expect.stringContaining('Maison Fonte'),
      expect.stringContaining('La Grande Cuisine'),
      expect.stringContaining('Marché du coin'),
    ])
    expect(shops[0]).toHaveTextContent('€89')
    expect(within(dialog).getByText('the cheapest')).toBeInTheDocument()
    expect(within(dialog).queryByRole('textbox', { name: /Your link/ })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Add a shop' })).toBeInTheDocument()
  })

  it('opens the same wide dialog on desktop, with one close button', async () => {
    mockDesktopViewport(true)
    renderEditor()

    const dialog = await openEditDialog('Stoneware dinner plates')

    expect(within(dialog).getAllByRole('button', { name: 'Close' })).toHaveLength(1)
  })

  it('saves the name, the quantity, the note and a shop link, and shows them in the row at once', async () => {
    const user = userEvent.setup()
    listItemsApi.updateListItem.mockReturnValue(new Promise(() => undefined))
    renderEditor()
    const dialog = await openEditDialog('Cast-iron casserole, 24 cm')

    const name = within(dialog).getByRole('textbox', { name: /Name/ })
    await user.clear(name)
    await user.type(name, 'Red casserole 🍲')
    await user.click(within(dialog).getByRole('button', { name: 'Increase' }))
    await user.clear(within(dialog).getByRole('textbox', { name: /Note for your guests/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Add a shop' }))
    await user.type(within(dialog).getByRole('textbox', { name: /Your link/ }), 'shop.example/red')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(listItemsApi.updateListItem).toHaveBeenCalledWith(CASSEROLE_ID, {
        customName: 'Red casserole 🍲',
        quantityDesired: 2,
        creatorNote: null,
        customUrl: 'https://shop.example/red',
      })
    })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(within(itemsList()).getByRole('button', { name: 'Red casserole 🍲' })).toBeVisible()
    expect(within(itemsList()).queryByText('the red one!')).not.toBeInTheDocument()
  })

  it('closes without a request when nothing changed', async () => {
    const user = userEvent.setup()
    renderEditor()
    const dialog = await openEditDialog('Stoneware dinner plates')

    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(listItemsApi.updateListItem).not.toHaveBeenCalled()
  })

  it('keeps the dialog open with an inline error for an empty name or a bad link', async () => {
    const user = userEvent.setup()
    renderEditor()
    const dialog = await openEditDialog('Stoneware dinner plates')

    await user.clear(within(dialog).getByRole('textbox', { name: /Name/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Add a shop' }))
    await user.type(within(dialog).getByRole('textbox', { name: /Your link/ }), 'not a link')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await within(dialog).findByRole('textbox', { name: /Name/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(within(dialog).getByRole('textbox', { name: /Your link/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(listItemsApi.updateListItem).not.toHaveBeenCalled()
  })

  it('asks before removing the gift from the dialog, then removes it with an Undo toast', async () => {
    const user = userEvent.setup()
    renderEditor()
    const dialog = await openEditDialog('Stoneware dinner plates')

    await user.click(within(dialog).getByRole('button', { name: 'Remove from the list' }))
    const confirm = await screen.findByRole('alertdialog', {
      name: 'Remove Stoneware dinner plates?',
    })
    await user.click(within(confirm).getByRole('button', { name: 'Remove from the list' }))

    await waitFor(() => {
      expect(
        within(itemsList()).queryByRole('button', { name: 'Stoneware dinner plates' }),
      ).not.toBeInTheDocument()
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('2 editors · 2 items')).toBeInTheDocument()
    expect((await waitForUndoToast()).message).toBe('Stoneware dinner plates removed from the list')
    expect(listItemsApi.deleteListItem).not.toHaveBeenCalled()
  })
})
