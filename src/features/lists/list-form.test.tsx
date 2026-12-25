import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { MAX_LIST_DESCRIPTION_LENGTH } from '@keimelion/sdk/schemas'
import type {
  ListDetailParsed,
  ListsCreateRequestInput,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildEditorList, WEDDING_LIST_ID, WEDDING_TYPE_ID } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { ListForm } from './components/list-form'
import { ListFormModes } from './list-form'
import type { ListFormMode } from './list-form'
import type { UpdateListInput } from '@/data-access/lists/lists.api'

const listsApi = vi.hoisted(() => ({
  createList: vi.fn<(input: ListsCreateRequestInput) => Promise<ListDetailParsed>>(),
  updateList: vi.fn<(input: UpdateListInput) => Promise<ListDetailParsed>>(),
  deleteList: vi.fn<(listId: string) => Promise<void>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn() }))

vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/lib/notify', () => notifications)

const BIRTHDAY_TYPE_ID = 'b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2'
const NEW_LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'

const OCCASION_TYPES: OccasionTypesListResponseParsed = [
  { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  { id: BIRTHDAY_TYPE_ID, slug: 'birthday', label: 'Birthday', emoji: null },
]

const WEDDING_LIST = buildEditorList({
  description: 'Thank you for being part of it.',
  tags: [{ id: '20000000-0000-4000-8000-000000000001', name: 'kitchen', slug: 'kitchen' }],
})

function validationError(path: string): ApiError {
  return new ApiError({
    status: 400,
    code: 'BAD_REQUEST',
    message: 'Validation failed',
    metadata: { issues: [{ path, message: 'Invalid', code: 'invalid_format' }] },
  })
}

function renderCreateForm(occasionTypeId: string | null = null): {
  onCreated: ReturnType<typeof vi.fn>
  onClose: ReturnType<typeof vi.fn>
} {
  const onCreated = vi.fn()
  const onClose = vi.fn()
  renderWithQueryClient(
    <ListForm mode={{ type: ListFormModes.CREATE, occasionTypeId, onCreated }} onClose={onClose} />,
  )
  return { onCreated, onClose }
}

interface EditCallbacks {
  onSaved: ReturnType<typeof vi.fn>
  onDeleted: ReturnType<typeof vi.fn>
}

function renderEditForm(isOwner: boolean): EditCallbacks {
  const callbacks = { onSaved: vi.fn(), onDeleted: vi.fn() }
  const mode: ListFormMode = { type: ListFormModes.EDIT, list: WEDDING_LIST, isOwner, ...callbacks }
  renderWithQueryClient(<ListForm mode={mode} onClose={vi.fn()} />)
  return callbacks
}

function dialog(): HTMLElement {
  return screen.getByRole('dialog', { name: /new list|edit list/i })
}

beforeEach(() => {
  mockDesktopViewport(true)
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue(OCCASION_TYPES)
  listsApi.createList.mockResolvedValue(buildEditorList({ id: NEW_LIST_ID, title: 'Ben turns 6' }))
  listsApi.updateList.mockResolvedValue(WEDDING_LIST)
  listsApi.deleteList.mockResolvedValue(undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('ListForm in create mode', () => {
  it('preselects the occasion of the inspiration list it was opened from', async () => {
    renderCreateForm(WEDDING_TYPE_ID)

    expect(await screen.findByRole('radio', { name: 'Wedding' })).toBeChecked()
  })

  it('offers the occasions as tiles, a private list, and an optional date with its hint', async () => {
    renderCreateForm()

    expect(await screen.findByRole('radio', { name: 'Wedding' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Birthday' })).toBeInTheDocument()
    expect(screen.getByText('No date, no countdown. You can add it later.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Date/ })).toBeInTheDocument()
    expect(within(dialog()).getAllByText('Private').length).toBeGreaterThan(0)
  })

  it('previews the header live in the paper of the chosen occasion', async () => {
    const user = userEvent.setup()
    renderCreateForm()

    expect(screen.getByText('Your list')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ben turns 6')
    await user.click(await screen.findByRole('radio', { name: 'Birthday' }))

    const previewTitle = screen.getByText('Ben turns 6')
    expect(previewTitle.parentElement).toHaveClass('bg-paper-mustard')
    expect(within(previewTitle.parentElement ?? dialog()).getByText('Birthday')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Birthday' })).toBeChecked()
  })

  it('requires a name, inline, before calling the API', async () => {
    const user = userEvent.setup()
    renderCreateForm()

    await user.click(screen.getByRole('button', { name: 'Create the list' }))

    expect(await screen.findByText('Give your list a name.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
    expect(listsApi.createList).not.toHaveBeenCalled()
  })

  it('creates the list with its occasion, tags and description, then hands it over', async () => {
    const user = userEvent.setup()
    const { onCreated } = renderCreateForm()

    await user.type(screen.getByRole('textbox', { name: 'Name' }), '  Ben turns 6  ')
    await user.click(await screen.findByRole('radio', { name: 'Birthday' }))
    await user.type(screen.getByRole('textbox', { name: /^Tags/ }), 'toys{Enter}')
    await user.type(screen.getByRole('textbox', { name: /^Description/ }), 'Lego and books')
    await user.click(screen.getByRole('button', { name: 'Create the list' }))

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith(expect.objectContaining({ id: NEW_LIST_ID }))
    })
    expect(listsApi.createList).toHaveBeenCalledWith({
      title: 'Ben turns 6',
      occasionTypeId: BIRTHDAY_TYPE_ID,
      eventDate: null,
      tags: ['toys'],
      description: 'Lego and books',
    })
  })

  it('shows a field rejected by the API next to that field', async () => {
    listsApi.createList.mockRejectedValue(validationError('title'))
    const user = userEvent.setup()
    renderCreateForm()

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ben turns 6')
    await user.click(screen.getByRole('button', { name: 'Create the list' }))

    expect(await screen.findByText("This name can't be used. Try another one.")).toBeInTheDocument()
  })

  it('explains a connection failure under the form', async () => {
    listsApi.createList.mockRejectedValue(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    const user = userEvent.setup()
    renderCreateForm()

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ben turns 6')
    await user.click(screen.getByRole('button', { name: 'Create the list' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/check your connection/i)
  })

  it('offers a retry when the occasions cannot be loaded', async () => {
    occasionTypesApi.fetchOccasionTypes.mockRejectedValueOnce(new Error('boom'))
    const user = userEvent.setup()
    renderCreateForm()

    expect(await screen.findByText("We couldn't load the occasions.")).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('radio', { name: 'Wedding' })).toBeInTheDocument()
  })

  it('puts Close at the top and Create the list at the bottom on mobile', async () => {
    mockDesktopViewport(false)
    const user = userEvent.setup()
    const { onClose } = renderCreateForm()

    const buttons = within(screen.getByRole('dialog')).getAllByRole('button')
    expect(buttons[0]).toHaveAccessibleName('Close')
    expect(buttons.at(-1)).toHaveAccessibleName('Create the list')
    expect(buttons.at(-1)).toHaveAttribute('type', 'submit')
    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalled()
  })
})

describe('ListForm in edit mode', () => {
  it('prefills the form and saves only once something changed', async () => {
    const user = userEvent.setup()
    const { onSaved } = renderEditForm(true)

    const name = screen.getByRole('textbox', { name: 'Name' })
    expect(name).toHaveValue("Léa & Axel's wedding")
    expect(await screen.findByRole('radio', { name: 'Wedding' })).toBeChecked()
    expect(screen.getByText('kitchen')).toBeInTheDocument()
    expect(screen.queryByText('Private')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()

    await user.clear(name)
    await user.type(name, 'Our wedding')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled()
    })
    expect(listsApi.updateList).toHaveBeenCalledWith({
      listId: WEDDING_LIST_ID,
      changes: {
        title: 'Our wedding',
        occasionTypeId: WEDDING_TYPE_ID,
        eventDate: '2027-06-14',
        tags: ['kitchen'],
        description: 'Thank you for being part of it.',
        personalNote: null,
      },
    })
  })

  it('refuses a description over the maximum of the API, then saves it once shortened', async () => {
    const user = userEvent.setup()
    const { onSaved } = renderEditForm(true)
    const description = screen.getByRole('textbox', { name: /^Description/ })

    await user.clear(description)
    await user.click(description)
    await user.paste('a'.repeat(MAX_LIST_DESCRIPTION_LENGTH + 1))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(
      await screen.findByText(
        `Keep it to ${String(MAX_LIST_DESCRIPTION_LENGTH)} characters at most.`,
      ),
    ).toBeInTheDocument()
    expect(listsApi.updateList).not.toHaveBeenCalled()

    await user.clear(description)
    await user.paste('Thank you all')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled()
    })
  })

  it('lets the owner write a personal note, counted and limited to 240 characters', async () => {
    const user = userEvent.setup()
    const { onSaved } = renderEditForm(true)
    const note = screen.getByRole('textbox', { name: /^A word about this list/ })
    expect(screen.getByText('0/240')).toBeInTheDocument()

    await user.click(note)
    await user.paste('a'.repeat(241))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Keep it to 240 characters at most.')).toBeInTheDocument()
    expect(listsApi.updateList).not.toHaveBeenCalled()

    await user.clear(note)
    await user.paste('All I really used')
    expect(screen.getByText('17/240')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled()
    })
    expect(listsApi.updateList).toHaveBeenCalledWith(
      expect.objectContaining({
        changes: expect.objectContaining({ personalNote: 'All I really used' }) as unknown,
      }),
    )
  })

  it('lets an editor change the name, tags and description only', async () => {
    const user = userEvent.setup()
    renderEditForm(false)

    expect(screen.queryByRole('radiogroup', { name: 'Occasion' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Date/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Delete this list/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /^A word about/ })).not.toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: /^Description/ }), ' See you!')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(listsApi.updateList).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        changes: {
          title: "Léa & Axel's wedding",
          tags: ['kitchen'],
          description: 'Thank you for being part of it. See you!',
        },
      })
    })
  })

  it('asks before deleting, naming the list, then deletes it', async () => {
    const user = userEvent.setup()
    const { onDeleted } = renderEditForm(true)

    await user.click(screen.getByRole('button', { name: /Delete this list/ }))
    const confirmation = await screen.findByRole('alertdialog', {
      name: "Delete “Léa & Axel's wedding”?",
    })
    await user.click(within(confirmation).getByRole('button', { name: 'Delete the list' }))

    await waitFor(() => {
      expect(onDeleted).toHaveBeenCalled()
    })
    expect(listsApi.deleteList).toHaveBeenCalledWith(WEDDING_LIST_ID)
  })

  it('keeps the list and says so when the deletion fails', async () => {
    listsApi.deleteList.mockRejectedValue(new Error('boom'))
    const user = userEvent.setup()
    const { onDeleted } = renderEditForm(true)

    await user.click(screen.getByRole('button', { name: /Delete this list/ }))
    const confirmation = await screen.findByRole('alertdialog')
    await user.click(within(confirmation).getByRole('button', { name: 'Delete the list' }))

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't delete the list. Try again in a moment.",
      })
    })
    expect(onDeleted).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('tells an editor who lost access that the list cannot be changed', async () => {
    listsApi.updateList.mockRejectedValue(
      new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Forbidden', metadata: {} }),
    )
    const user = userEvent.setup()
    renderEditForm(false)

    await user.type(screen.getByRole('textbox', { name: 'Name' }), '!')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent("You can't change this list.")
  })
})
