import { ApiError } from '@keimelion/sdk/client'
import { ListVisibilities } from '@keimelion/sdk/enums'
import type { ListDetailParsed, ListsGetItemsResponseParsed } from '@keimelion/sdk/schemas'
import { QueryClientProvider } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { create } from 'qrcode'
import { IntlProvider } from 'react-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useList } from '@/features/list-editor/hooks/use-list'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorRole } from '@/features/list-editor/list-editor'
import { buildListDetailQueryKey } from '@/features/lists/lists-query-keys'
import { QrCard, QrCardAppearances } from '@/features/share/components/qr-card'
import { ShareLinkCard } from '@/features/share/components/share-link-card'
import { useSetListVisibility } from '@/features/share/hooks/use-set-list-visibility'
import { buildQrLayout } from '@/features/share/qr-layout'
import { buildShareLink } from '@/features/share/share'
import { enMessages } from '@/lib/i18n/messages/en'
import { buildEditorList, WEDDING_LIST_ID, WEDDING_SLUG } from '@/test/list-fixtures'
import { createTestQueryClient } from '@/test/test-utils'

const listsApi = vi.hoisted(() => ({
  fetchList: vi.fn<(listId: string) => Promise<ListDetailParsed>>(),
  setListVisibility:
    vi.fn<(input: { listId: string; visibility: string }) => Promise<ListDetailParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn(), notifySuccess: vi.fn() }))

vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/lib/notify', () => notifications)

const HTTP_FORBIDDEN = 403
const COPIED_FEEDBACK_MS = 2000
const MAX_BOW_AREA_RATIO = 0.2
const SHARE_CODE = '3c9sq8vk'
const PUBLIC_LIST = buildEditorList({ visibility: ListVisibilities.PUBLIC, slug: SHARE_CODE })
const PRIVATE_LIST = buildEditorList({ visibility: ListVisibilities.PRIVATE, slug: SHARE_CODE })
const SHARE_URL = new URL(`/l/${SHARE_CODE}`, window.location.origin).href
const SHORT_LINK = SHARE_URL.replace(/^https?:\/\//, '')
const CARD_TITLE_PATTERN = /Public link for guests|Private list/

function wrapperFor(queryClient: QueryClient): React.ComponentType<{ children: React.ReactNode }> {
  return function Wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
    return (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </IntlProvider>
    )
  }
}

interface CardHarnessProps {
  role: EditorRole
  hasNativeShare: boolean
  onOpenQrCode: () => void
}

function CardHarness({ role, hasNativeShare, onOpenQrCode }: CardHarnessProps): React.JSX.Element {
  const listQuery = useList(WEDDING_LIST_ID)
  if (listQuery.data === undefined) return <p>Loading</p>
  return (
    <ShareLinkCard
      list={listQuery.data}
      role={role}
      hasNativeShare={hasNativeShare}
      isInPanel={false}
      onOpenQrCode={onOpenQrCode}
    />
  )
}

async function renderCard(
  list: ListDetailParsed,
  props: Partial<CardHarnessProps> = {},
): Promise<{ onOpenQrCode: () => void }> {
  listsApi.fetchList.mockResolvedValue(list)
  const onOpenQrCode = vi.fn()
  render(
    <CardHarness
      role={props.role ?? EditorRoles.OWNER}
      hasNativeShare={props.hasNativeShare ?? false}
      onOpenQrCode={props.onOpenQrCode ?? onOpenQrCode}
    />,
    { wrapper: wrapperFor(createTestQueryClient()) },
  )
  await screen.findByRole('region', { name: CARD_TITLE_PATTERN })
  return { onOpenQrCode }
}

function linkCard(): HTMLElement {
  return screen.getByRole('region', { name: CARD_TITLE_PATTERN })
}

beforeEach(() => {
  listsApi.fetchListItems.mockReturnValue(new Promise(() => undefined))
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
  Reflect.deleteProperty(navigator, 'share')
})

describe('buildShareLink', () => {
  it('builds the absolute public link from the short share code, and its form without the protocol', () => {
    expect(buildShareLink(SHARE_CODE)).toEqual({ url: SHARE_URL, shortLabel: SHORT_LINK })
  })

  it('keeps the links of lists that still carry an older, title-based slug', () => {
    expect(buildShareLink(WEDDING_SLUG).url).toBe(
      new URL(`/l/${WEDDING_SLUG}`, window.location.origin).href,
    )
  })
})

describe('useSetListVisibility', () => {
  function renderVisibilityHook(): {
    queryClient: QueryClient
    mutate: (visibility: 'public' | 'private') => void
  } {
    const queryClient = createTestQueryClient()
    queryClient.setQueryDefaults(buildListDetailQueryKey(WEDDING_LIST_ID), { gcTime: Infinity })
    queryClient.setQueryData(buildListDetailQueryKey(WEDDING_LIST_ID), PRIVATE_LIST)
    const { result } = renderHook(() => useSetListVisibility(WEDDING_LIST_ID), {
      wrapper: wrapperFor(queryClient),
    })
    return {
      queryClient,
      mutate: (visibility) => {
        result.current.mutate(visibility)
      },
    }
  }

  function cachedVisibility(queryClient: QueryClient): string | undefined {
    return queryClient.getQueryData<ListDetailParsed>(buildListDetailQueryKey(WEDDING_LIST_ID))
      ?.visibility
  }

  it('makes the list public at once and keeps the saved list, leaving the success message to the caller', async () => {
    listsApi.setListVisibility.mockResolvedValue(PUBLIC_LIST)
    const { queryClient, mutate } = renderVisibilityHook()

    act(() => {
      mutate(ListVisibilities.PUBLIC)
    })

    await waitFor(() => {
      expect(cachedVisibility(queryClient)).toBe(ListVisibilities.PUBLIC)
    })
    expect(notifications.notifySuccess).not.toHaveBeenCalled()
    expect(listsApi.setListVisibility).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      visibility: ListVisibilities.PUBLIC,
    })
  })

  it('rolls back and explains that only the owner can change it on a 403', async () => {
    listsApi.setListVisibility.mockRejectedValue(
      new ApiError({
        status: HTTP_FORBIDDEN,
        code: 'FORBIDDEN',
        message: 'Forbidden',
        metadata: {},
      }),
    )
    const { queryClient, mutate } = renderVisibilityHook()

    act(() => {
      mutate(ListVisibilities.PUBLIC)
    })

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't change who sees your list",
        description: 'Only the owner of the list can change this.',
      })
    })
    expect(cachedVisibility(queryClient)).toBe(ListVisibilities.PRIVATE)
  })
})

describe('ShareLinkCard', () => {
  it('opens the guest page without spoiling what was reserved', async () => {
    await renderCard(PUBLIC_LIST)

    const link = screen.getByRole('link', { name: /View as a guest/ })
    expect(link).toHaveAttribute('href', `/l/${SHARE_CODE}?preview=1`)
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('shows the short link and copies the full link at once on a public list, Copied for 2 s', async () => {
    await renderCard(PUBLIC_LIST)
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })

    expect(
      within(linkCard()).getByRole('textbox', { name: 'Public link of your list' }),
    ).toHaveValue(SHORT_LINK)
    expect(within(linkCard()).getByText('Public')).toBeInTheDocument()
    await user.click(within(linkCard()).getByRole('button', { name: 'Copy' }))

    await expect(navigator.clipboard.readText()).resolves.toBe(SHARE_URL)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(await within(linkCard()).findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS)
    })
    expect(within(linkCard()).getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })

  it('offers no link on a private list: the owner makes it public, then the link is copied', async () => {
    listsApi.setListVisibility.mockResolvedValue(PUBLIC_LIST)
    await renderCard(PRIVATE_LIST)
    const user = userEvent.setup()

    expect(linkCard()).toHaveAccessibleName('Private list')
    expect(within(linkCard()).queryByRole('textbox')).not.toBeInTheDocument()
    expect(within(linkCard()).queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument()
    expect(within(linkCard()).queryByRole('button', { name: 'QR code' })).not.toBeInTheDocument()
    await user.click(
      within(linkCard()).getByRole('button', { name: 'Make it public and copy the link' }),
    )

    expect(listsApi.setListVisibility).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      visibility: ListVisibilities.PUBLIC,
    })
    await waitFor(() => {
      expect(notifications.notifySuccess).toHaveBeenCalledWith({
        title: 'Your list is public',
        description: 'The link is copied: paste it to your guests.',
      })
    })
    await expect(navigator.clipboard.readText()).resolves.toBe(SHARE_URL)
    expect(linkCard()).toHaveAccessibleName('Public link for guests')
    expect(
      within(linkCard()).getByRole('textbox', { name: 'Public link of your list' }),
    ).toHaveValue(SHORT_LINK)
  })

  it('copies nothing and keeps the list private when making it public fails', async () => {
    listsApi.setListVisibility.mockRejectedValue(
      new ApiError({
        status: HTTP_FORBIDDEN,
        code: 'FORBIDDEN',
        message: 'Forbidden',
        metadata: {},
      }),
    )
    await renderCard(PRIVATE_LIST)
    const user = userEvent.setup()

    await user.click(
      within(linkCard()).getByRole('button', { name: 'Make it public and copy the link' }),
    )

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledTimes(1)
    })
    await expect(navigator.clipboard.readText()).resolves.toBe('')
    expect(notifications.notifySuccess).not.toHaveBeenCalled()
    expect(linkCard()).toHaveAccessibleName('Private list')
  })

  it('opens the QR code from a public list', async () => {
    const { onOpenQrCode } = await renderCard(PUBLIC_LIST)

    await userEvent.setup().click(within(linkCard()).getByRole('button', { name: 'QR code' }))

    expect(onOpenQrCode).toHaveBeenCalledTimes(1)
  })

  it('lets the owner make a public list private again', async () => {
    listsApi.setListVisibility.mockResolvedValue(PRIVATE_LIST)
    await renderCard(PUBLIC_LIST)
    const user = userEvent.setup()

    await user.click(within(linkCard()).getByRole('button', { name: 'Make it private again' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Make your list private again?' })
    await user.click(within(dialog).getByRole('button', { name: 'Make it private' }))

    expect(listsApi.setListVisibility).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      visibility: ListVisibilities.PRIVATE,
    })
    expect(await within(linkCard()).findByText('Private list')).toBeInTheDocument()
    expect(notifications.notifySuccess).toHaveBeenCalledWith({
      title: 'Your list is private again',
    })
  })

  it('tells an editor of a private list that only the owner can share it, without a link', async () => {
    await renderCard(PRIVATE_LIST, { role: EditorRoles.EDITOR })

    expect(linkCard()).toHaveTextContent('The owner can make it public to send it to guests.')
    expect(within(linkCard()).queryByRole('textbox')).not.toBeInTheDocument()
    expect(within(linkCard()).queryByRole('button')).not.toBeInTheDocument()
  })

  it('waits for the first gifts before offering to share a private list', async () => {
    listsApi.fetchListItems.mockResolvedValue({ items: [] })
    await renderCard(PRIVATE_LIST)

    expect(
      await within(linkCard()).findByText(
        "Add a few gifts first: you'll make it public and send the link afterwards.",
      ),
    ).toBeInTheDocument()
    expect(within(linkCard()).queryByRole('button')).not.toBeInTheDocument()
  })

  it('hides Make it private again from an editor of a public list', async () => {
    await renderCard(PUBLIC_LIST, { role: EditorRoles.EDITOR })

    expect(
      within(linkCard()).queryByRole('button', { name: 'Make it private again' }),
    ).not.toBeInTheDocument()
  })

  it('opens the native share sheet with the list link when the device has one', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    await renderCard(PUBLIC_LIST, { hasNativeShare: true })
    const user = userEvent.setup()

    await user.click(within(linkCard()).getByRole('button', { name: 'Share' }))

    expect(share).toHaveBeenCalledWith({
      title: PUBLIC_LIST.title,
      text: `Here is our gift list: ${PUBLIC_LIST.title}`,
      url: SHARE_URL,
    })
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('stays quiet when the guest closes the native share sheet', async () => {
    const share = vi
      .fn<(data: ShareData) => Promise<void>>()
      .mockRejectedValue(new DOMException('Share cancelled', 'AbortError'))
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    await renderCard(PUBLIC_LIST, { hasNativeShare: true })

    await userEvent.setup().click(within(linkCard()).getByRole('button', { name: 'Share' }))

    await waitFor(() => {
      expect(share).toHaveBeenCalledTimes(1)
    })
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('falls back to Copy only when the device cannot share natively', async () => {
    await renderCard(PUBLIC_LIST, { hasNativeShare: false })

    expect(within(linkCard()).queryByRole('button', { name: 'Share' })).not.toBeInTheDocument()
    expect(within(linkCard()).getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })
})

describe('buildQrLayout', () => {
  const layout = buildQrLayout(SHARE_URL)

  it('uses high error correction, so the bow can sit in the middle', () => {
    expect(layout.size).toBe(create(SHARE_URL, { errorCorrectionLevel: 'H' }).modules.size)
    expect(layout.size).toBeGreaterThan(
      create(SHARE_URL, { errorCorrectionLevel: 'L' }).modules.size,
    )
  })

  it('keeps the centred quiet zone of the bow at 20% of the code at most, and empty', () => {
    const { bowArea, size, darkModules } = layout

    expect(bowArea.span / size).toBeLessThanOrEqual(MAX_BOW_AREA_RATIO)
    expect(bowArea.row + bowArea.span / 2).toBe(size / 2)
    expect(
      darkModules.some(
        ({ row, column }) =>
          row >= bowArea.row &&
          row < bowArea.row + bowArea.span &&
          column >= bowArea.column &&
          column < bowArea.column + bowArea.span,
      ),
    ).toBe(false)
  })

  it('draws the three finder patterns apart from the data modules', () => {
    expect(layout.finders).toHaveLength(3)
    expect(layout.darkModules.some(({ row, column }) => row < 7 && column < 7)).toBe(false)
  })
})

describe('QrCard', () => {
  it('shows the code with the bow, the list title and the short link under it', () => {
    const { container } = render(
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QrCard
          listTitle={PUBLIC_LIST.title}
          occasionSlug="wedding"
          link={{ url: SHARE_URL, shortLabel: SHORT_LINK }}
          appearance={QrCardAppearances.PRINTED}
          qrCodeRef={null}
        />
      </IntlProvider>,
    )

    expect(
      screen.getByRole('img', { name: `QR code that opens ${SHORT_LINK}` }),
    ).toBeInTheDocument()
    expect(screen.getByText("we're getting married!")).toBeInTheDocument()
    expect(screen.getByText(PUBLIC_LIST.title)).toBeInTheDocument()
    expect(screen.getByText(SHORT_LINK)).toHaveClass('font-mono')
    expect(container.querySelector('figure')).toHaveClass('light')
  })

  it('draws the code large and flat on screen, without the printed card shadow', () => {
    const { container } = render(
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QrCard
          listTitle={PUBLIC_LIST.title}
          occasionSlug="wedding"
          link={{ url: SHARE_URL, shortLabel: SHORT_LINK }}
          appearance={QrCardAppearances.ON_SCREEN}
          qrCodeRef={null}
        />
      </IntlProvider>,
    )

    expect(container.querySelector('figure')).not.toHaveClass('shadow-float')
    expect(screen.getByRole('img', { name: `QR code that opens ${SHORT_LINK}` })).toHaveClass(
      'size-[220px]',
    )
  })
})
