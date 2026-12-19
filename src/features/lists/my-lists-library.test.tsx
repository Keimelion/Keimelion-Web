import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { RenderHookResult } from '@testing-library/react'
import { ApiError } from '@keimelion/sdk/client'
import type {
  CollaboratorsAcceptInviteResponseParsed,
  ListDetailParsed,
  ListItemDetailParsed,
  ListsCreateRequestInput,
  ListsGetItemsResponseParsed,
  ListsListResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearSession,
  markAccountBanned,
  markEmailNotVerified,
  saveSession,
} from '@/data-access/_shared/auth-storage'
import type { AddCatalogItemInput, DuplicateListInput } from '@/data-access/lists/lists.api'
import { useAddToList } from '@/features/browse/hooks/use-add-to-list'
import { useAcceptListInvite } from '@/features/collaboration/hooks/use-accept-list-invite'
import { useLeaveList } from '@/features/collaboration/hooks/use-leave-list'
import { useRemoveListItem } from '@/features/item-sheet/hooks/use-remove-list-item'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'
import { useCreateList } from '@/features/lists/hooks/use-create-list'
import { useDeleteList } from '@/features/lists/hooks/use-delete-list'
import { useDuplicateList } from '@/features/lists/hooks/use-duplicate-list'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { MyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { buildListItemsQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import type { MyList } from '@/features/lists/my-lists'
import {
  buildEditorItems,
  buildEditorList,
  buildMyList,
  buildListItem,
  buildPerson,
  FIXTURE_DATE,
  LEA_ID,
} from '@/test/list-fixtures'
import { createIntlWrapper } from '@/test/test-utils'

const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<() => Promise<ListsListResponseParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
  createList: vi.fn<(input: ListsCreateRequestInput) => Promise<ListDetailParsed>>(),
  duplicateList: vi.fn<(input: DuplicateListInput) => Promise<ListDetailParsed>>(),
  deleteList: vi.fn<(listId: string) => Promise<void>>(),
  addCatalogItemToList: vi.fn<(input: AddCatalogItemInput) => Promise<ListItemDetailParsed>>(),
}))
const listItemsApi = vi.hoisted(() => ({
  deleteListItem: vi.fn<(listItemId: string) => Promise<void>>(),
}))
const collaboratorsApi = vi.hoisted(() => ({
  leaveList: vi.fn<(listId: string) => Promise<void>>(),
  acceptListInvite: vi.fn<(token: string) => Promise<CollaboratorsAcceptInviteResponseParsed>>(),
}))
const navigation = vi.hoisted(() => ({ reloadPage: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/list-items/list-items.api', () => listItemsApi)
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)
vi.mock('@/lib/full-page-navigation', () => navigation)
vi.mock('@/lib/notify', () => ({ notifySuccess: vi.fn(), notifyError: vi.fn() }))

const SAM_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const MINE_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const EDITED_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const VIEWED_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const NEW_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
const TEAPOT_ID = '10000000-0000-4000-8000-000000000001'
const LAMP_ID = '10000000-0000-4000-8000-000000000002'
const LONG_AGO_MS = 60 * 60 * 1000
const STALE_TIME_MS = 5 * 60 * 1000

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
  locale: 'en',
  emailVerifiedAt: FIXTURE_DATE,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: FIXTURE_DATE,
  updatedAt: FIXTURE_DATE,
}

function sharedList(id: string, role: 'editor' | 'viewer'): MyList {
  return buildMyList({
    id,
    owner: buildPerson(SAM_ID, 'Sam'),
    collaborators: [
      {
        inviteId: null,
        user: buildPerson(LEA_ID, 'Léa'),
        invitedEmail: null,
        status: 'accepted',
        role,
        expiresAt: null,
      },
    ],
  })
}

const MINE = buildMyList({ id: MINE_ID, itemCount: 1 })
const EDITED = sharedList(EDITED_ID, 'editor')
const VIEWED = sharedList(VIEWED_ID, 'viewer')
const TEAPOT_IN_MINE = {
  ...buildListItem({ id: 'row-1', name: 'Teapot' }),
  listId: MINE_ID,
  itemId: TEAPOT_ID,
}
const TEAPOT_IN_EDITED = { ...TEAPOT_IN_MINE, id: 'row-2', listId: EDITED_ID }
const LAMP = buildListItem({ id: LAMP_ID, name: 'Lamp' })

const ITEMS_BY_LIST_ID: Readonly<Record<string, ListsGetItemsResponseParsed>> = {
  [MINE_ID]: buildEditorItems([TEAPOT_IN_MINE]),
  [EDITED_ID]: buildEditorItems([TEAPOT_IN_EDITED]),
}

let queryClient: QueryClient

function listsPage(lists: MyList[]): ListsListResponseParsed {
  return {
    items: lists,
    pagination: { page: 1, limit: 100, total: lists.length, totalPages: 1 },
  }
}

interface LibraryHarness<TAction> {
  library: MyListsLibrary
  action: TAction
}

function renderLibrary<TAction>(
  useAction: () => TAction,
): RenderHookResult<LibraryHarness<TAction>, unknown> {
  const IntlWrapper = createIntlWrapper()
  return renderHook(() => ({ library: useMyListsLibrary(), action: useAction() }), {
    wrapper: ({ children }) => (
      <IntlWrapper>
        <QueryClientProvider client={queryClient}>
          <MyListsLibraryLoader />
          {children}
        </QueryClientProvider>
      </IntlWrapper>
    ),
  })
}

function useNothing(): null {
  return null
}

async function expectTeapotIn(
  result: { current: LibraryHarness<unknown> },
  listIds: readonly string[],
): Promise<void> {
  await waitFor(() => {
    expect(result.current.library.listIdsByItemId.get(TEAPOT_ID) ?? []).toEqual(listIds)
  })
}

function expectListsLoadedOnce(): void {
  const loadedListIds = listsApi.fetchListItems.mock.calls.map(([listId]) => listId)
  expect(loadedListIds.filter((id) => id === MINE_ID)).toHaveLength(1)
  expect(loadedListIds.filter((id) => id === EDITED_ID)).toHaveLength(1)
  expect(listsApi.fetchLists).toHaveBeenCalledTimes(1)
}

beforeEach(() => {
  vi.resetAllMocks()
  localStorage.clear()
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: STALE_TIME_MS } },
  })
  saveSession('access', 'refresh', LEA)
  listsApi.fetchLists.mockResolvedValue(listsPage([MINE, EDITED, VIEWED]))
  listsApi.fetchListItems.mockImplementation((listId) =>
    Promise.resolve(ITEMS_BY_LIST_ID[listId] ?? buildEditorItems([])),
  )
})

afterEach(() => {
  focusManager.setFocused(undefined)
  queryClient.clear()
})

describe('loading the library', () => {
  it('loads once the lists I own or edit with their gifts, and shares them', async () => {
    const { result } = renderLibrary(useMyLists)

    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    expect(result.current.library.itemsByListId.get(MINE_ID)).toHaveLength(1)
    expectListsLoadedOnce()
    expect(listsApi.fetchListItems).not.toHaveBeenCalledWith(VIEWED_ID)
  })

  it('loads nothing for a guest', () => {
    clearSession()
    const { result } = renderLibrary(useNothing)

    expect(result.current.library.listIdsByItemId.size).toBe(0)
    expect(listsApi.fetchLists).not.toHaveBeenCalled()
  })

  it('loads nothing while the email has to be confirmed', () => {
    markEmailNotVerified()
    renderLibrary(useNothing)

    expect(listsApi.fetchLists).not.toHaveBeenCalled()
  })

  it('only misses the marks of a list that fails to load', async () => {
    listsApi.fetchListItems.mockImplementation((listId) =>
      listId === MINE_ID
        ? Promise.reject(
            new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
          )
        : Promise.resolve(buildEditorItems([TEAPOT_IN_EDITED])),
    )
    const { result } = renderLibrary(useNothing)

    await expectTeapotIn(result, [EDITED_ID])
    expect(result.current.library.itemsByListId.has(MINE_ID)).toBe(false)
  })

  it('refreshes on window focus only the list that went stale', async () => {
    const { result } = renderLibrary(useNothing)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    act(() => {
      queryClient.setQueryData(buildListItemsQueryKey(EDITED_ID), buildEditorItems([]), {
        updatedAt: Date.now() - LONG_AGO_MS,
      })
    })
    listsApi.fetchListItems.mockClear()

    act(() => {
      focusManager.setFocused(false)
      focusManager.setFocused(true)
    })

    await waitFor(() => {
      expect(listsApi.fetchListItems).toHaveBeenCalledWith(EDITED_ID)
    })
    expect(listsApi.fetchListItems).toHaveBeenCalledTimes(1)
    expect(listsApi.fetchLists).toHaveBeenCalledTimes(1)
  })
})

describe('keeping the library up to date', () => {
  it('marks an added gift at once, from the response', async () => {
    listsApi.addCatalogItemToList.mockResolvedValue({ ...LAMP, listId: MINE_ID })
    const { result } = renderLibrary(() => useAddToList(LEA_ID))
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    listsApi.fetchListItems.mockReset()
    listsApi.fetchListItems.mockReturnValue(new Promise(() => undefined))

    act(() => {
      result.current.action.mutate({
        list: { id: MINE_ID, title: MINE.title },
        item: { itemId: LAMP_ID },
        product: LAMP.item,
        quantityDesired: 1,
        isAddingMore: false,
      })
    })

    await waitFor(() => {
      expect(result.current.library.listIdsByItemId.get(LAMP_ID)).toEqual([MINE_ID])
    })
    expect(listsApi.fetchListItems.mock.calls).toEqual([[MINE_ID]])
  })

  it('unmarks a removed gift at once, and marks it again when the delete fails', async () => {
    const deletion = Promise.withResolvers<undefined>()
    listItemsApi.deleteListItem.mockReturnValue(deletion.promise)
    const { result } = renderLibrary(() => useRemoveListItem(MINE_ID))
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])

    act(() => {
      result.current.action(TEAPOT_IN_MINE)
    })
    await expectTeapotIn(result, [EDITED_ID])

    act(() => {
      deletion.reject(new Error('offline'))
    })
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    expectListsLoadedOnce()
  })

  it('adds a new empty list without asking for its gifts', async () => {
    const created = buildEditorList({ id: NEW_ID })
    listsApi.createList.mockResolvedValue(created)
    const { result } = renderLibrary(useCreateList)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    listsApi.fetchLists.mockRejectedValue(new Error('only the first-list question asks again'))

    await act(() => result.current.action.mutateAsync({ title: 'New' }))

    await waitFor(() => {
      expect(result.current.library.itemsByListId.get(NEW_ID)).toEqual([])
    })
    expect(queryClient.getQueryData<MyList[]>(MY_LISTS_QUERY_KEY)?.[0]).toEqual({
      ...created,
      itemCount: 0,
    })
    expect(listsApi.fetchListItems).not.toHaveBeenCalledWith(NEW_ID)
  })

  it('loads only the copy after a duplication', async () => {
    listsApi.duplicateList.mockResolvedValue(buildEditorList({ id: NEW_ID }))
    const { result } = renderLibrary(useDuplicateList)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    listsApi.fetchListItems.mockClear()
    listsApi.fetchListItems.mockResolvedValue(
      buildEditorItems([{ ...TEAPOT_IN_MINE, id: 'row-3', listId: NEW_ID }]),
    )

    await act(() => result.current.action.mutateAsync({ listId: MINE_ID, title: null }))

    await expectTeapotIn(result, [NEW_ID, MINE_ID, EDITED_ID])
    expect(listsApi.fetchListItems.mock.calls).toEqual([[NEW_ID]])
    const lists = queryClient.getQueryData<MyList[]>(MY_LISTS_QUERY_KEY)
    expect(lists?.find(({ id }) => id === NEW_ID)?.itemCount).toBe(MINE.itemCount)
  })

  it('forgets a deleted list', async () => {
    listsApi.deleteList.mockResolvedValue(undefined)
    const { result } = renderLibrary(useDeleteList)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])

    await act(() => result.current.action.mutateAsync(MINE_ID))

    await expectTeapotIn(result, [EDITED_ID])
    expectListsLoadedOnce()
  })

  it('forgets a list I left', async () => {
    collaboratorsApi.leaveList.mockResolvedValue(undefined)
    const { result } = renderLibrary(useLeaveList)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])

    await act(() => result.current.action.mutateAsync({ listId: EDITED_ID, listTitle: 'Nour' }))

    await expectTeapotIn(result, [MINE_ID])
    expectListsLoadedOnce()
  })

  it('loads only the joined list after an accepted invitation', async () => {
    collaboratorsApi.acceptListInvite.mockResolvedValue(
      {} as CollaboratorsAcceptInviteResponseParsed,
    )
    const { result } = renderLibrary(useAcceptListInvite)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    listsApi.fetchLists.mockResolvedValue(listsPage([MINE, EDITED, sharedList(NEW_ID, 'editor')]))
    listsApi.fetchListItems.mockClear()

    await act(() => result.current.action.mutateAsync('token'))

    await waitFor(() => {
      expect(result.current.library.itemsByListId.has(NEW_ID)).toBe(true)
    })
    expect(listsApi.fetchListItems.mock.calls).toEqual([[NEW_ID]])
  })

  it('keeps a change made while the lists are being refreshed', async () => {
    listsApi.deleteList.mockResolvedValue(undefined)
    const { result } = renderLibrary(useDeleteList)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])
    let answerOldRefresh: (response: ListsListResponseParsed) => void = () => undefined
    listsApi.fetchLists
      .mockReturnValueOnce(
        new Promise((resolve) => {
          answerOldRefresh = resolve
        }),
      )
      .mockResolvedValueOnce(listsPage([EDITED]))
    act(() => {
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
    })

    await act(() => result.current.action.mutateAsync(MINE_ID))
    await act(async () => {
      answerOldRefresh(listsPage([MINE, EDITED]))
      await Promise.resolve()
    })

    await expectTeapotIn(result, [EDITED_ID])
  })
})

describe('ending the session', () => {
  it.each([
    ['a sign-out', clearSession],
    ['an account ban', markAccountBanned],
  ])('drops the cache on %s', async (_label, endSession) => {
    const { result } = renderLibrary(useNothing)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])

    await act(async () => {
      endSession()
      await Promise.resolve()
    })

    await expectTeapotIn(result, [])
    expect(queryClient.getQueryData(MY_LISTS_QUERY_KEY)).toBeUndefined()
    expect(queryClient.getQueryData(buildListItemsQueryKey(MINE_ID))).toBeUndefined()
    expect(navigation.reloadPage).not.toHaveBeenCalled()
  })

  it('drops the cache and starts over when another user signs in from another tab', async () => {
    const { result } = renderLibrary(useNothing)
    await expectTeapotIn(result, [MINE_ID, EDITED_ID])

    await act(async () => {
      saveSession('access-2', 'refresh-2', { ...LEA, id: SAM_ID })
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(navigation.reloadPage).toHaveBeenCalledOnce()
    })
    expect(queryClient.getQueryData(buildListItemsQueryKey(MINE_ID))).toBeUndefined()
  })
})
