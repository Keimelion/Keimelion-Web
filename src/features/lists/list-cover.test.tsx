import { createElement, useEffect, useEffectEvent } from 'react'
import type { Area } from 'react-easy-crop'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserEvent } from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type { ListDetailParsed, OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UpdateListInput } from '@/data-access/lists/lists.api'
import type { PhotoCrop } from '@/lib/crop-photo'
import { buildEditorList } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { ListForm } from './components/list-form'
import { ListFormModes } from './list-form'

const listsApi = vi.hoisted(() => ({
  updateList: vi.fn<(input: UpdateListInput) => Promise<ListDetailParsed>>(),
}))
const cropping = vi.hoisted(() => ({
  cropPhoto: vi.fn<(crop: PhotoCrop, maxWidthPx: number) => Promise<File>>(),
  area: { current: { x: 0, y: 0, width: 0, height: 0 } },
}))

vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => ({
  fetchOccasionTypes: (): Promise<OccasionTypesListResponseParsed> => Promise.resolve([]),
}))
vi.mock('react-easy-crop', () => ({ default: CropperStub }))
vi.mock('@/lib/crop-photo', () => ({ cropPhoto: cropping.cropPhoto, QUARTER_TURN_DEGREES: 90 }))

const PHOTO_URL = 'blob:cover'
const PHOTO = new File(['photo'], 'nursery.png', { type: 'image/png' })
const CROPPED_COVER = new File(['cropped'], 'photo.jpg', { type: 'image/jpeg' })
const LARGE_AREA: Area = { x: 0, y: 0, width: 1500, height: 1000 }
const SMALL_AREA: Area = { x: 0, y: 0, width: 900, height: 600 }

interface CropperStubProps {
  aspect: number
  onCropComplete: (area: Area, areaPixels: Area) => void
  mediaProps: React.ImgHTMLAttributes<HTMLImageElement>
}

function CropperStub({ aspect, onCropComplete, mediaProps }: CropperStubProps): React.JSX.Element {
  const emitCrop = useEffectEvent(() => {
    onCropComplete(cropping.area.current, cropping.area.current)
  })
  useEffect(() => {
    emitCrop()
  }, [])
  return createElement('img', {
    'data-testid': 'cropped-photo',
    'data-aspect': aspect,
    ...mediaProps,
  })
}

const COVER_IMAGE: NonNullable<ListDetailParsed['coverImage']> = {
  id: '70000000-0000-4000-8000-000000000001',
  hash: 'a'.repeat(64),
  mime: 'image/webp',
  sizeBytes: 1,
  width: 1500,
  height: 1000,
  createdAt: new Date('2026-12-01T00:00:00.000Z'),
  urls: {
    sm: 'https://cdn.example.com/sm.webp',
    md: 'https://cdn.example.com/md.webp',
    lg: 'https://cdn.example.com/lg.webp',
  },
}

const INSPIRATION_LIST = buildEditorList({ isInspiration: true, language: 'en' })
const LIST_WITH_COVER = { ...INSPIRATION_LIST, coverImage: COVER_IMAGE }

function renderEditForm(list: ListDetailParsed, isOwner = true): ReturnType<typeof vi.fn> {
  const onSaved = vi.fn()
  renderWithQueryClient(
    <ListForm
      mode={{ type: ListFormModes.EDIT, list, isOwner, onSaved, onDeleted: vi.fn() }}
      onClose={vi.fn()}
    />,
  )
  return onSaved
}

function coverField(): HTMLElement {
  return screen.getByRole('group', { name: 'Cover photo' })
}

function getPhotoInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  if (input === null) throw new Error('No photo input')
  return input
}

async function cropNewCover(user: UserEvent): Promise<void> {
  await user.upload(getPhotoInput(), PHOTO)
  await screen.findByTestId('cropped-photo')
  await user.click(screen.getByRole('button', { name: 'Use this photo' }))
  await waitFor(() => {
    expect(screen.queryByRole('dialog', { name: 'Crop the cover' })).not.toBeInTheDocument()
  })
}

beforeEach(() => {
  mockDesktopViewport(true)
  URL.createObjectURL = vi.fn(() => PHOTO_URL)
  URL.revokeObjectURL = vi.fn()
  cropping.area.current = LARGE_AREA
  cropping.cropPhoto.mockResolvedValue(CROPPED_COVER)
  listsApi.updateList.mockResolvedValue(LIST_WITH_COVER)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('list cover field', () => {
  it('is only offered to the owner of an inspiration list', () => {
    renderEditForm(buildEditorList())
    expect(screen.queryByRole('group', { name: 'Cover photo' })).not.toBeInTheDocument()
  })

  it('is hidden from an editor of an inspiration list', () => {
    renderEditForm(LIST_WITH_COVER, false)
    expect(screen.queryByRole('group', { name: 'Cover photo' })).not.toBeInTheDocument()
  })

  it('crops the chosen photo in 3:2, previews it, then sends it with the form', async () => {
    const user = userEvent.setup()
    const onSaved = renderEditForm(INSPIRATION_LIST)
    expect(screen.queryByRole('img', { name: 'Cover of the list' })).not.toBeInTheDocument()
    expect(within(coverField()).getByRole('button', { name: 'Add a cover' })).toBeInTheDocument()

    await user.upload(getPhotoInput(), PHOTO)
    expect(await screen.findByTestId('cropped-photo')).toHaveAttribute('data-aspect', '1.5')
    expect(screen.queryByRole('button', { name: 'Rotate left' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Use this photo' }))

    expect(await screen.findByRole('img', { name: 'Cover of the list' })).toHaveAttribute(
      'src',
      PHOTO_URL,
    )
    expect(cropping.cropPhoto).toHaveBeenCalledWith(
      { photoUrl: PHOTO_URL, area: LARGE_AREA, quarterTurns: 0 },
      1600,
    )
    expect(listsApi.updateList).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled()
    })
    const input = listsApi.updateList.mock.calls[0]?.[0]
    expect(input?.coverImage).toBe(CROPPED_COVER)
    expect(input?.changes).not.toHaveProperty('clearCoverImage')
  })

  it('refuses a crop under 1200 pixels wide', async () => {
    cropping.area.current = SMALL_AREA
    const user = userEvent.setup()
    renderEditForm(INSPIRATION_LIST)

    await user.upload(getPhotoInput(), PHOTO)

    expect(await screen.findByText(/This photo is too small here/)).toHaveTextContent(
      'at least 1200 × 800 px',
    )
    expect(screen.getByRole('button', { name: 'Use this photo' })).toBeDisabled()
  })

  it('refuses a file that is not a photo, keeping the current cover', async () => {
    renderEditForm(LIST_WITH_COVER)

    fireEvent.change(getPhotoInput(), {
      target: { files: [new File(['text'], 'notes.txt', { type: 'text/plain' })] },
    })

    expect(await screen.findByText('Use a JPG, PNG or WebP photo.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Cover of the list' })).toHaveAttribute(
      'src',
      COVER_IMAGE.urls.md,
    )
  })

  it('removes the current cover once saved', async () => {
    const user = userEvent.setup()
    const onSaved = renderEditForm(LIST_WITH_COVER)

    await user.click(within(coverField()).getByRole('button', { name: 'Remove cover' }))
    expect(screen.queryByRole('img', { name: 'Cover of the list' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled()
    })
    const input = listsApi.updateList.mock.calls[0]?.[0]
    expect(input?.coverImage).toBeNull()
    expect(input?.changes).toHaveProperty('clearCoverImage', true)
  })

  it('drops a new cover removed before saving', async () => {
    const user = userEvent.setup()
    renderEditForm(INSPIRATION_LIST)
    await cropNewCover(user)

    await user.click(within(coverField()).getByRole('button', { name: 'Remove cover' }))

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('shows a cover rejected by the API next to the field', async () => {
    listsApi.updateList.mockRejectedValue(
      new ApiError({
        status: HttpStatus.BAD_REQUEST,
        code: ErrorCode.INVALID_IMAGE,
        message: 'Invalid image',
        metadata: {},
      }),
    )
    const user = userEvent.setup()
    const onSaved = renderEditForm(INSPIRATION_LIST)
    await cropNewCover(user)

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Use a JPG, PNG or WebP photo.')).toBeInTheDocument()
    expect(onSaved).not.toHaveBeenCalled()
    expect(screen.getByRole('img', { name: 'Cover of the list' })).toBeInTheDocument()
  })
})
