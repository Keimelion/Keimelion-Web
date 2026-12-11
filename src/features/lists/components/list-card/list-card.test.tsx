import { render, screen, within } from '@testing-library/react'
import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { IntlProvider } from 'react-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { frMessages } from '@/lib/i18n/messages/fr'
import {
  buildCategory,
  buildEditorItems,
  buildEditorList,
  buildListItem,
  buildPerson,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { renderWithIntl } from '@/test/test-utils'
import { ListCard } from './list-card'

const TODAY = new Date(2026, 10, 17, 9, 30)
const SAM_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const WEDDING: OccasionTypeSummaryParsed = {
  id: WEDDING_TYPE_ID,
  slug: 'wedding',
  label: 'Wedding',
  emoji: null,
}
const WEDDING_PAPER_CLASS_NAME = 'bg-paper-lilac'
const PHOTO_URL = 'https://images.example.com/teapot.jpg'

type ListCardProps = React.ComponentProps<typeof ListCard>

function buildCard(overrides: Partial<ListCardProps>): React.JSX.Element {
  return (
    <ul>
      <ListCard
        list={buildEditorList()}
        occasion={WEDDING}
        isJustCreated={false}
        isShared={false}
        gifts={[]}
        {...overrides}
      />
    </ul>
  )
}

function renderCard(overrides: Partial<ListCardProps> = {}): HTMLElement {
  const { container } = renderWithIntl(buildCard(overrides))
  return container
}

function renderFrenchCard(overrides: Partial<ListCardProps>): void {
  render(
    <IntlProvider locale="fr" messages={frMessages}>
      {buildCard(overrides)}
    </IntlProvider>,
  )
}

function buildGifts(count: number): EditorItem[] {
  return buildEditorItems(
    Array.from({ length: count }, (_, position) =>
      buildListItem({ id: `gift-${String(position)}`, name: `Gift ${String(position)}` }),
    ),
  ).items
}

function giftThumbs(container: HTMLElement): Element[] {
  return [...container.querySelectorAll('[class*="size-[34px]"]')]
}

function withPhoto(gift: EditorItem): EditorItem {
  return {
    ...gift,
    item: {
      ...gift.item,
      image: {
        id: 'image-1',
        urls: { sm: PHOTO_URL, md: PHOTO_URL, lg: PHOTO_URL },
      } as unknown as NonNullable<EditorItem['item']['image']>,
    },
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(TODAY)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('ListCard', () => {
  it('opens the list', () => {
    renderCard()

    expect(screen.getByRole('link', { name: "Léa & Axel's wedding" })).toHaveAttribute(
      'href',
      `/lists/${buildEditorList().id}`,
    )
  })

  it('prints the title on the occasion paper and the gifts on the raised body', () => {
    const container = renderCard({ gifts: buildGifts(2) })

    const header = container.querySelector<HTMLElement>(`.${WEDDING_PAPER_CLASS_NAME}`)
    expect(header).toContainElement(screen.getByRole('heading', { level: 3 }))
    expect(header).toContainElement(screen.getByText('Private'))
    expect(header).not.toContainElement(screen.getByText('2 gifts'))
    expect(header?.lastElementChild?.querySelector('pattern circle')).toHaveClass('fill-raised')
  })

  it('shows a cream pill on a private list', () => {
    renderCard({ list: buildEditorList({ visibility: 'private' }) })

    expect(screen.getByText('Private')).toHaveClass('bg-raised', 'text-ink')
  })

  it('shows an ink pill on a public list', () => {
    renderCard({ list: buildEditorList({ visibility: 'public' }) })

    expect(screen.getByText('Public')).toHaveClass('bg-inverse', 'text-on-inverse')
  })

  it('counts down to the date of the list', () => {
    const container = renderCard()

    expect(container).toHaveTextContent('Wedding · June 14, 2027')
    expect(screen.getByText('in 209 days')).toHaveClass('font-hand')
    expect(screen.queryByText('Add a date')).not.toBeInTheDocument()
  })

  it('invites to add a date, in plain text with a calendar, when there is none', () => {
    renderCard({ list: buildEditorList({ eventDate: null }) })

    const addDate = screen.getByText('Add a date')
    expect(addDate).not.toHaveClass('font-hand')
    expect(addDate.querySelector('svg')).toBeInTheDocument()
  })

  it('shows three thumbs at most next to the gift count', () => {
    const container = renderCard({ gifts: buildGifts(8) })

    expect(screen.getByText('8 gifts')).toBeInTheDocument()
    expect(giftThumbs(container)).toHaveLength(3)
  })

  it('gives a gift its photo, or else the colour of its category', () => {
    const [photoGift] = buildGifts(1)
    const [bookGift] = buildEditorItems([
      buildListItem({
        id: 'book',
        name: 'Novels',
        categories: [{ ...buildCategory('books', 'Books'), slug: 'books-media' }],
      }),
    ]).items
    if (photoGift === undefined || bookGift === undefined) throw new Error('Missing gift fixture')
    const container = renderCard({ gifts: [withPhoto(photoGift), bookGift] })

    const [photoThumb, bookThumb] = giftThumbs(container)
    expect(photoThumb).toHaveClass('bg-photo-surface')
    expect(photoThumb?.querySelector('img')).toHaveAttribute('src', PHOTO_URL)
    expect(bookThumb).toHaveClass('bg-paper-rose')
  })

  it('reads 0 gifts, without a thumb, on an empty list', () => {
    const container = renderCard({ gifts: [] })

    expect(screen.getByText('0 gifts')).toBeInTheDocument()
    expect(giftThumbs(container)).toHaveLength(0)
  })

  it.each([
    [0, '0 cadeau'],
    [1, '1 cadeau'],
    [8, '8 cadeaux'],
  ])('counts %i gifts in French as "%s"', (count, label) => {
    renderFrenchCard({ gifts: buildGifts(count) })

    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('hides the count and the thumbs until the gifts are loaded', () => {
    const container = renderCard({ gifts: null })

    expect(container).not.toHaveTextContent(/gift/)
    expect(giftThumbs(container)).toHaveLength(0)
    expect(screen.getByRole('list', { name: 'People on this list' })).toBeInTheDocument()
  })

  it('never tells how many gifts are reserved or given', () => {
    const gifts = buildEditorItems([
      buildListItem({ id: 'teapot', name: 'Teapot', quantityReservedTotal: 1 }),
    ]).items
    const container = renderCard({ gifts })

    expect(screen.getByText('1 gift')).toBeInTheDocument()
    expect(container).not.toHaveTextContent(/reserved|given/i)
  })

  it('names the owner of a list shared with me', () => {
    renderCard({ list: buildEditorList({ owner: buildPerson(SAM_ID, 'Sam') }), isShared: true })

    expect(screen.getByText('for Sam')).toBeInTheDocument()
    const owner = screen.getByRole('list', { name: 'List owner' })
    expect(within(owner).getByText('Sam')).toBeInTheDocument()
  })

  it('keeps the owner off my own lists', () => {
    renderCard()

    expect(screen.queryByText(/^for /)).not.toBeInTheDocument()
  })
})
