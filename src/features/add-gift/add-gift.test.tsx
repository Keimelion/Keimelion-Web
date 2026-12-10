import { fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  CategoryTreeNodeParsed,
  ListItemDetailParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { IntlProvider } from 'react-intl'
import { TooltipProvider } from '@/components/ui/tooltip'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AddListItemInput } from '@/data-access/lists/lists.api'
import { enMessages } from '@/lib/i18n/messages/en'
import { buildListItem, WEDDING_LIST_ID } from '@/test/list-fixtures'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { createTestQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { AddGiftIntents, isUnreadableDraft, readAlreadyInList, toAddGiftRequest } from './add-gift'
import type { AddGiftIntent, ItemDraft } from './add-gift'
import {
  giftFormInputSchema,
  parsePastedProductUrl,
  parseProductUrl,
} from './add-gift.input-schemas'
import type { GiftFormValues } from './add-gift.input-schemas'
import { AddGiftDialog } from './components/add-gift-dialog'
import { usePasteAnywhere } from './hooks/use-paste-anywhere'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const itemsApi = vi.hoisted(() => ({
  previewItemFromUrl: vi.fn<(sourceUrl: string) => Promise<ItemDraft>>(),
}))
const listsApi = vi.hoisted(() => ({
  addListItem: vi.fn<(input: AddListItemInput) => Promise<ListItemDetailParsed>>(),
}))
const listItemsApi = vi.hoisted(() => ({
  updateListItemQuantity:
    vi.fn<(listItemId: string, quantityDesired: number) => Promise<ListItemDetailParsed>>(),
}))
const categoriesApi = vi.hoisted(() => ({
  fetchCategories: vi.fn<() => Promise<CategoryTreeNodeParsed[]>>(),
}))
const usersApi = vi.hoisted(() => ({
  fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>(),
}))
const notifications = vi.hoisted(() => ({
  notifyError: vi.fn(),
  notifySuccess: vi.fn(),
  notifyHighlight: vi.fn(),
}))

vi.mock('@/data-access/items/items.api', () => itemsApi)
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/list-items/list-items.api', () => listItemsApi)
vi.mock('@/data-access/categories/categories.api', () => categoriesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/notify', () => notifications)

const LIST_TITLE = "Léa & Axel's wedding"
const PRODUCT_URL = 'https://sonora-audio.example/headphones-studio'
const IMAGE_URL = 'https://cdn.sonora-audio.example/headphones.jpg'
const EXISTING_LIST_ITEM_ID = '10000000-0000-4000-8000-000000000009'
const TECH_ID = '40000000-0000-4000-8000-000000000001'
const KITCHEN_ID = '40000000-0000-4000-8000-000000000002'
const TRAVEL_ID = '40000000-0000-4000-8000-000000000003'

const HEADPHONES_DRAFT: ItemDraft = {
  name: 'Studio Wireless Headphones',
  sourceUrl: PRODUCT_URL,
  price: '149.00',
  currency: 'EUR',
  imageUrl: IMAGE_URL,
  tags: ['music'],
  categories: [TECH_ID],
  description: 'Over-ear, 40 hours of battery.',
}

function category(id: string, name: string): CategoryTreeNodeParsed {
  return { id, parentId: null, name, slug: name.toLowerCase(), depth: 0, children: [] }
}

const CATEGORIES = [
  category(TECH_ID, 'Tech'),
  category(KITCHEN_ID, 'Kitchen'),
  category(TRAVEL_ID, 'Travel'),
]

const ADDED_ITEM = buildListItem({ id: EXISTING_LIST_ITEM_ID, name: 'Added' })

function renderAddGift(intent: AddGiftIntent = { type: AddGiftIntents.DEFAULT }): {
  onClose: ReturnType<typeof vi.fn>
} {
  const onClose = vi.fn()
  render(
    <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
      <QueryClientProvider client={createTestQueryClient()}>
        <TooltipProvider>
          <AddGiftDialog
            list={{ id: WEDDING_LIST_ID, title: LIST_TITLE }}
            intent={intent}
            onClose={onClose}
          />
        </TooltipProvider>
      </QueryClientProvider>
    </IntlProvider>,
  )
  return { onClose }
}

function alreadyInListError(): ApiError {
  return new ApiError({
    status: HttpStatus.CONFLICT,
    code: ErrorCode.LIST_ITEM_ALREADY_EXISTS,
    message: 'Already in this list',
    metadata: { listItemId: EXISTING_LIST_ITEM_ID, quantityDesired: 2 },
  })
}

function stubClipboard(clipboard: Pick<Clipboard, 'readText'> | undefined): void {
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
}

function lastAddedProduct(): AddListItemInput {
  const call = listsApi.addListItem.mock.lastCall
  if (call === undefined) throw new Error('addListItem was not called')
  return call[0]
}

beforeEach(() => {
  mockDesktopViewport(false)
  reducedMotionPreference.isReduced = true
  categoriesApi.fetchCategories.mockResolvedValue(CATEGORIES)
  usersApi.fetchCurrentUser.mockRejectedValue(new Error('signed out in tests'))
  listsApi.addListItem.mockResolvedValue(ADDED_ITEM)
  listItemsApi.updateListItemQuantity.mockResolvedValue(ADDED_ITEM)
})

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard')
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('product links', () => {
  it('adds https to a bare shop address and upgrades http', () => {
    expect(parseProductUrl('shop.example/p/1')).toBe('https://shop.example/p/1')
    expect(parseProductUrl(' http://shop.example/p/1 ')).toBe('https://shop.example/p/1')
  })

  it('rejects text that is not a shop address', () => {
    expect(parseProductUrl('')).toBeNull()
    expect(parseProductUrl('hello')).toBeNull()
    expect(parseProductUrl('ftp://shop.example/p/1')).toBeNull()
  })

  it('only treats a pasted text as a link when it starts with http', () => {
    expect(parsePastedProductUrl(PRODUCT_URL)).toBe(PRODUCT_URL)
    expect(parsePastedProductUrl('shop.example/p/1')).toBeNull()
    expect(parsePastedProductUrl(`see ${PRODUCT_URL}`)).toBeNull()
  })
})

describe('drafts', () => {
  it('treats a draft named after the shop, without photo nor price, as unreadable', () => {
    const minimalDraft: ItemDraft = {
      name: 'sonora-audio.example',
      sourceUrl: PRODUCT_URL,
      currency: 'EUR',
    }
    expect(isUnreadableDraft(minimalDraft, PRODUCT_URL)).toBe(true)
    expect(isUnreadableDraft({ ...minimalDraft, price: '10.00' }, PRODUCT_URL)).toBe(false)
    expect(isUnreadableDraft(HEADPHONES_DRAFT, PRODUCT_URL)).toBe(false)
  })

  it('reads the existing list item from a 409, and nothing from other errors', () => {
    expect(readAlreadyInList(alreadyInListError())).toEqual({
      listItemId: EXISTING_LIST_ITEM_ID,
      quantityDesired: 2,
    })
    expect(readAlreadyInList(new Error('boom'))).toBeNull()
  })
})

describe('toAddGiftRequest', () => {
  const values: GiftFormValues = {
    name: ' Headphones ',
    price: '149,90',
    currency: 'EUR',
    sourceUrl: PRODUCT_URL,
    imageUrl: IMAGE_URL,
    photo: null,
    gtin: null,
    quantityDesired: 2,
    categories: [TECH_ID],
    tags: ['music'],
    description: '',
    creatorNote: 'the black one',
  }

  it('sends the edited draft as a product, with a decimal-point price', () => {
    const { product, photo } = toAddGiftRequest(giftFormInputSchema.parse(values))
    expect(photo).toBeNull()
    expect(product).toEqual({
      name: 'Headphones',
      price: '149.90',
      currency: 'EUR',
      sourceUrl: PRODUCT_URL,
      imageUrl: IMAGE_URL,
      quantityDesired: 2,
      categories: [TECH_ID],
      tags: ['music'],
      creatorNote: 'the black one',
    })
  })

  it('drops the scraped image when a photo is uploaded', () => {
    const photo = new File(['photo'], 'gift.png', { type: 'image/png' })
    const request = toAddGiftRequest(giftFormInputSchema.parse({ ...values, photo }))
    expect(request.photo).toBe(photo)
    expect(request.product).not.toHaveProperty('imageUrl')
  })

  it('leaves out empty optional fields and sends an empty note as null', () => {
    const { product } = toAddGiftRequest(
      giftFormInputSchema.parse({
        ...values,
        price: '',
        sourceUrl: '',
        imageUrl: null,
        categories: [],
        tags: [],
        creatorNote: '',
      }),
    )
    expect(product).toEqual({
      name: 'Headphones',
      currency: 'EUR',
      quantityDesired: 2,
      creatorNote: null,
    })
  })
})

describe('AddGiftDialog', () => {
  it('shows one form, the link on top and the gift under it, without reading the clipboard', () => {
    const readText = vi.fn(() => Promise.resolve(PRODUCT_URL))
    stubClipboard({ readText })
    renderAddGift()

    expect(screen.getByRole('region', { name: /Fill from a link/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Paste the copied link' })).toBeInTheDocument()
    const link = screen.getByRole('textbox', { name: 'Product link' })
    const byHand = screen.getByText('or fill it in by hand')
    const name = screen.getByRole('textbox', { name: 'Name' })
    expect(link.compareDocumentPosition(byHand) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(byHand.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('textbox', { name: 'Description' })).not.toBeInTheDocument()
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /More details/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(readText).not.toHaveBeenCalled()
  })

  it('reads the clipboard only on Paste the copied link, then reads the page', async () => {
    const user = userEvent.setup()
    const readText = vi.fn(() => Promise.resolve(PRODUCT_URL))
    stubClipboard({ readText })
    itemsApi.previewItemFromUrl.mockResolvedValue(HEADPHONES_DRAFT)
    renderAddGift()

    await user.click(screen.getByRole('button', { name: 'Paste the copied link' }))

    expect(readText).toHaveBeenCalledOnce()
    expect(await screen.findByDisplayValue('Studio Wireless Headphones')).toBeInTheDocument()
    expect(itemsApi.previewItemFromUrl).toHaveBeenCalledWith(PRODUCT_URL)
  })

  it('hides the clipboard card when the browser cannot read it', () => {
    stubClipboard(undefined)
    renderAddGift()

    expect(screen.queryByText('Copied a link from a shop?')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Product link' })).toBeInTheDocument()
  })

  it('reads a pasted link on Enter and fills the rest of the form, details folded', async () => {
    const user = userEvent.setup()
    let resolveDraft: (draft: ItemDraft) => void = () => undefined
    itemsApi.previewItemFromUrl.mockReturnValue(
      new Promise((resolve) => {
        resolveDraft = resolve
      }),
    )
    renderAddGift()

    await user.type(screen.getByRole('textbox', { name: 'Product link' }), `${PRODUCT_URL}{Enter}`)
    expect(await screen.findByText('unwrapping the page…')).toBeInTheDocument()
    resolveDraft(HEADPHONES_DRAFT)

    expect(await screen.findByDisplayValue('Studio Wireless Headphones')).toBeInTheDocument()
    expect(screen.getByDisplayValue('149.00')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/Page read: \d+ fields filled/)
    expect(screen.getByDisplayValue('Studio Wireless Headphones')).toHaveClass('ring-success-soft')
    expect(screen.getByRole('img', { name: 'Photo of the gift' })).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue(1)
    const details = screen.getByRole('button', { name: /More details/ })
    expect(details).toHaveAttribute('aria-expanded', 'false')
    expect(await within(details).findByText('Tech')).toBeInTheDocument()
    expect(within(details).getByText('music')).toBeInTheDocument()
    expect(within(details).getByText('· description filled')).toBeInTheDocument()
    await user.click(details)
    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue(
      'Over-ear, 40 hours of battery.',
    )
    expect(listsApi.addListItem).not.toHaveBeenCalled()
  })

  it('adds the edited draft to the list, then closes with a highlighted toast', async () => {
    const user = userEvent.setup()
    itemsApi.previewItemFromUrl.mockResolvedValue(HEADPHONES_DRAFT)
    const { onClose } = renderAddGift({ type: AddGiftIntents.LINK, sourceUrl: PRODUCT_URL })

    const name = await screen.findByDisplayValue('Studio Wireless Headphones')
    await user.clear(name)
    await user.type(name, 'Black headphones')
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    await user.type(screen.getByRole('textbox', { name: /Note for your guests/ }), 'the black one!')
    await user.click(screen.getByRole('button', { name: 'Add to the list' }))

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce()
    })
    expect(lastAddedProduct()).toEqual({
      listId: WEDDING_LIST_ID,
      image: null,
      product: {
        name: 'Black headphones',
        price: '149.00',
        currency: 'EUR',
        sourceUrl: PRODUCT_URL,
        imageUrl: IMAGE_URL,
        quantityDesired: 2,
        categories: [TECH_ID],
        tags: ['music'],
        description: 'Over-ear, 40 hours of battery.',
        creatorNote: 'the black one!',
      },
    })
    expect(notifications.notifyHighlight).toHaveBeenCalledWith({
      title: 'Black headphones added',
      description: `Now on ${LIST_TITLE}`,
    })
  })

  it('keeps the link and lets the gift be filled by hand when the page cannot be read', async () => {
    itemsApi.previewItemFromUrl.mockResolvedValue({
      name: 'sonora-audio.example',
      sourceUrl: PRODUCT_URL,
      currency: 'EUR',
    })
    renderAddGift({ type: AddGiftIntents.LINK, sourceUrl: PRODUCT_URL })

    expect(await screen.findByText("We couldn't read this page")).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Product link' })).toHaveValue(PRODUCT_URL)
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('')
  })

  it('says the same when reading the page fails on the network', async () => {
    itemsApi.previewItemFromUrl.mockRejectedValue(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    renderAddGift({ type: AddGiftIntents.LINK, sourceUrl: PRODUCT_URL })

    expect(await screen.findByText("We couldn't read this page")).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Product link' })).toHaveValue(PRODUCT_URL)
  })

  it('asks only for a name, and sends a minimal product', async () => {
    const user = userEvent.setup()
    const { onClose } = renderAddGift()

    await user.click(screen.getByRole('button', { name: 'Add to the list' }))
    expect(await screen.findByText('Give the gift a name.')).toBeInTheDocument()
    expect(listsApi.addListItem).not.toHaveBeenCalled()

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'A weekend in Lisbon')
    await user.click(screen.getByRole('button', { name: /More details/ }))
    await user.click(await screen.findByRole('button', { name: 'Travel' }))
    await user.click(screen.getByRole('button', { name: 'Add to the list' }))

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce()
    })
    expect(lastAddedProduct().product).toEqual({
      name: 'A weekend in Lisbon',
      currency: 'EUR',
      quantityDesired: 1,
      categories: [TRAVEL_ID],
      creatorNote: null,
    })
  })

  it('keeps at most two categories', async () => {
    const user = userEvent.setup()
    renderAddGift()

    await user.click(screen.getByRole('button', { name: /More details/ }))
    await user.click(await screen.findByRole('button', { name: 'Tech' }))
    await user.click(screen.getByRole('button', { name: 'Kitchen' }))
    await user.click(screen.getByRole('button', { name: 'Travel' }))

    expect(screen.getByRole('button', { name: 'Tech' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Kitchen' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Travel' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('sends an uploaded photo as a file', async () => {
    const user = userEvent.setup()
    renderAddGift()
    const photo = new File(['photo'], 'gift.png', { type: 'image/png' })

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Vase')
    const photoInput = document.querySelector('input[type="file"]')
    if (photoInput === null) throw new Error('missing photo input')
    fireEvent.change(photoInput, { target: { files: [photo] } })
    await user.click(screen.getByRole('button', { name: 'Add to the list' }))

    await waitFor(() => {
      expect(listsApi.addListItem).toHaveBeenCalledOnce()
    })
    expect(lastAddedProduct().image).toBe(photo)
  })

  it('offers to change the quantity when the gift is already on the list', async () => {
    const user = userEvent.setup()
    itemsApi.previewItemFromUrl.mockResolvedValue(HEADPHONES_DRAFT)
    listsApi.addListItem.mockRejectedValue(alreadyInListError())
    const { onClose } = renderAddGift({ type: AddGiftIntents.LINK, sourceUrl: PRODUCT_URL })

    await screen.findByDisplayValue('Studio Wireless Headphones')
    await user.click(screen.getByRole('button', { name: 'Add to the list' }))

    expect(await screen.findByText('Already on your list')).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue(3)
    await user.click(screen.getByRole('button', { name: 'Update the quantity' }))

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce()
    })
    expect(listItemsApi.updateListItemQuantity).toHaveBeenCalledWith(EXISTING_LIST_ITEM_ID, 3)
    expect(notifications.notifySuccess).toHaveBeenCalledWith({ title: 'Quantity updated: ×3' })
  })

  it('keeps the same single form on desktop, with a Cancel button', async () => {
    const user = userEvent.setup()
    mockDesktopViewport(true)
    const { onClose } = renderAddGift()

    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Product link' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('rejects a pasted text that is not a link', async () => {
    const user = userEvent.setup()
    renderAddGift()

    await user.type(screen.getByRole('textbox', { name: 'Product link' }), 'hello')
    await user.click(screen.getByRole('button', { name: 'Read the page' }))

    expect(await screen.findByText(/doesn't look like a product link/)).toBeInTheDocument()
    expect(itemsApi.previewItemFromUrl).not.toHaveBeenCalled()
  })
})

describe('usePasteAnywhere', () => {
  function paste(target: EventTarget, text: string): void {
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
    target.dispatchEvent(event)
  }

  it('opens on a product link pasted outside a text field', () => {
    const onProductUrl = vi.fn()
    renderHook(() => {
      usePasteAnywhere(true, onProductUrl)
    })

    paste(document.body, PRODUCT_URL)
    expect(onProductUrl).toHaveBeenCalledWith(PRODUCT_URL)
  })

  it('ignores text fields, plain text and a disabled page', () => {
    const onProductUrl = vi.fn()
    const { rerender } = renderHook(
      ({ isEnabled }: { isEnabled: boolean }) => {
        usePasteAnywhere(isEnabled, onProductUrl)
      },
      { initialProps: { isEnabled: true } },
    )
    const input = document.createElement('input')
    document.body.append(input)

    paste(input, PRODUCT_URL)
    paste(document.body, 'just some words')
    rerender({ isEnabled: false })
    paste(document.body, PRODUCT_URL)

    expect(onProductUrl).not.toHaveBeenCalled()
    input.remove()
  })
})
