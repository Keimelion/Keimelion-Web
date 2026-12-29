import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { renderWithIntl } from '@/test/test-utils'
import { buildBreadcrumbLinks } from './breadcrumb-links'
import { ClampSizes } from './clamp-sizes'
import { ClampedText } from './components/clamped-text'
import { ExpandableList } from './components/expandable-list'
import { InspirationAside } from './components/inspiration-aside'
import { ListStory } from './components/list-story'
import { pickCoverUrl } from './cover-url'
import { buildFrequentQuestions } from './frequent-questions'
import {
  filterByLocale,
  findLatestUpdate,
  findLocalesWithLists,
  groupByOccasion,
  pickRelatedLists,
  sortByNewest,
  splitParagraphs,
  toOccasionCopyValues,
} from './inspiration'
import type { InspirationList } from './inspiration'
import { loadInspirationListsOrNone } from './load-inspiration'

const server = vi.hoisted(() => ({
  fetchInspirationListsOnServer: vi.fn<() => Promise<InspirationList[]>>(),
}))

vi.mock('@/data-access/public-lists/public-lists.server-api', () => server)
vi.mock('next/navigation', () => ({ unstable_rethrow: vi.fn() }))
vi.mock('@/lib/i18n/server-translate', () => ({
  getServerTranslate: () => Promise.resolve(createEnglishServerTranslate()),
}))

const BIRTH = { id: 'birth-id', slug: 'birth', label: 'Birth', emoji: null }
const WEDDING = { id: 'wedding-id', slug: 'wedding', label: 'Wedding', emoji: null }
const OTHER = { id: 'other-id', slug: 'other', label: 'Other', emoji: null }
const OCCASION_TYPES: OccasionTypesListResponseParsed = [WEDDING, BIRTH, OTHER]
const CREATOR = { id: 'ines-id', username: 'ines', avatar: null }

function buildList(slug: string, overrides: Partial<InspirationList> = {}): InspirationList {
  return {
    id: slug,
    slug,
    title: slug,
    description: null,
    personalNote: null,
    language: 'fr',
    creator: CREATOR,
    occasionType: BIRTH,
    itemCount: 3,
    cover: null,
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    updatedAt: new Date('2026-11-01T00:00:00.000Z'),
    ...overrides,
  }
}

function toSlugs(lists: readonly InspirationList[]): string[] {
  return lists.map(({ slug }) => slug)
}

function mockTextHeights(scrollHeight: number, clientHeight: number): void {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight)
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('pickCoverUrl', () => {
  it('picks the variant closest to the asked width', () => {
    const urls = { sm: 'sm', md: 'md', lg: 'lg' }

    expect([256, 384, 828, 1080].map((width) => pickCoverUrl(urls, width))).toEqual([
      'sm',
      'sm',
      'md',
      'lg',
    ])
  })
})

describe('inspiration lists', () => {
  it('keeps the lists of the page language', () => {
    const lists = [buildList('fr'), buildList('en', { language: 'en' })]

    expect(toSlugs(filterByLocale(lists, 'en'))).toEqual(['en'])
    expect(findLocalesWithLists(lists)).toEqual(expect.arrayContaining(['fr', 'en']))
    expect(findLocalesWithLists([buildList('fr')])).toEqual(['fr'])
  })

  it('puts the newest list first, whatever its occasion', () => {
    const lists = [
      buildList('oldest', { createdAt: new Date('2026-10-01T00:00:00.000Z') }),
      buildList('newest', { createdAt: new Date('2026-12-01T00:00:00.000Z') }),
      buildList('wedding', {
        occasionType: WEDDING,
        createdAt: new Date('2026-11-15T00:00:00.000Z'),
      }),
    ]

    expect(toSlugs(sortByNewest(lists))).toEqual(['newest', 'wedding', 'oldest'])
  })

  it('groups lists by occasion in the API order, without empty occasions', () => {
    const groups = groupByOccasion(
      [buildList('a'), buildList('no-occasion', { occasionType: null }), buildList('b')],
      OCCASION_TYPES,
    )

    expect(groups.map(({ occasion, lists }) => [occasion.slug, toSlugs(lists)])).toEqual([
      ['birth', ['a', 'b']],
      ['other', ['no-occasion']],
    ])
  })

  it('suggests up to four related lists, same occasion first, never the list itself', () => {
    const lists = [
      buildList('wedding-1', { occasionType: WEDDING }),
      buildList('current'),
      buildList('wedding-2', { occasionType: WEDDING }),
      buildList('birth-1'),
      buildList('wedding-3', { occasionType: WEDDING }),
      buildList('wedding-4', { occasionType: WEDDING }),
    ]

    expect(toSlugs(pickRelatedLists({ lists, slug: 'current', occasionSlug: 'birth' }))).toEqual([
      'birth-1',
      'wedding-1',
      'wedding-2',
      'wedding-3',
    ])
  })

  it('finds the latest update', () => {
    const latest = new Date('2026-12-02T00:00:00.000Z')

    expect(findLatestUpdate([buildList('a', { updatedAt: latest }), buildList('b')])).toBe(latest)
    expect(findLatestUpdate([])).toBeNull()
  })

  it('splits a description into paragraphs', () => {
    expect(splitParagraphs('One.\n\nTwo.\n \nThree.')).toEqual(['One.', 'Two.', 'Three.'])
    expect(splitParagraphs(null)).toEqual([])
  })

  it('has copy for every occasion, named from the API when it is a new one', () => {
    const t = createEnglishServerTranslate()
    const nameOccasion = (slug: string, label: string): string =>
      t('inspiration.occasion.title', toOccasionCopyValues({ slug, label }))

    expect(nameOccasion('first-apartment', 'First apartment')).toBe('Housewarming gift list ideas')
    expect(nameOccasion('other', 'Other')).toBe('Gift list ideas for every other occasion')
    expect(nameOccasion('christmas', 'Christmas')).toBe('Gift list ideas: Christmas')
    expect(buildFrequentQuestions(BIRTH, t).map(({ question }) => question)).toEqual([
      'When should you create a baby list?',
      'What should go on a baby list?',
      'Do my guests need an account?',
    ])
  })
})

describe('loadInspirationListsOrNone', () => {
  beforeEach(() => {
    server.fetchInspirationListsOnServer.mockReset()
  })

  it('returns nothing when the API is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    server.fetchInspirationListsOnServer.mockRejectedValue(new Error('429'))

    await expect(loadInspirationListsOrNone()).resolves.toEqual([])
  })
})

describe('buildBreadcrumbLinks', () => {
  const t = createEnglishServerTranslate()

  it('starts at Inspiration, then the occasion of the list', () => {
    expect(buildBreadcrumbLinks({ occasion: BIRTH, t })).toEqual([
      { href: '/inspiration', label: 'Inspiration' },
      { href: '/inspiration/occasion/birth', label: 'Birth' },
    ])
    expect(buildBreadcrumbLinks({ occasion: null, t })).toEqual([
      { href: '/inspiration', label: 'Inspiration' },
    ])
  })
})

describe('ClampedText', () => {
  it('unfolds and folds a text that does not fit', async () => {
    mockTextHeights(200, 72)
    renderWithIntl(<ClampedText paragraphs={['Long text']} lines={ClampSizes.THREE_LINES} />)

    await userEvent.click(screen.getByRole('button', { name: 'Read more' }))
    const fold = screen.getByRole('button', { name: 'Show less' })
    expect(fold).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(fold)
    expect(screen.getByRole('button', { name: 'Read more' })).toBeInTheDocument()
  })

  it('has no button when the text fits', () => {
    mockTextHeights(48, 48)
    renderWithIntl(<ClampedText paragraphs={['Short text']} lines={ClampSizes.THREE_LINES} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('ExpandableList', () => {
  it('offers to show the lists after the ninth', async () => {
    renderWithIntl(<ExpandableList count={12}>{null}</ExpandableList>)

    const showOthers = screen.getByRole('button', { name: 'Show the other 3 lists' })
    await userEvent.click(showOthers)
    expect(showOthers).not.toBeInTheDocument()
  })

  it('has no button up to nine lists', () => {
    renderWithIntl(<ExpandableList count={9}>{null}</ExpandableList>)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('ListStory', () => {
  it('opens with the first paragraph and unfolds the others', async () => {
    renderWithIntl(<ListStory paragraphs={['The opening', 'The rest']} />)

    expect(screen.getByText('The opening')).not.toHaveClass('hidden')
    expect(screen.getByText('The rest')).toHaveClass('hidden')
    await userEvent.click(screen.getByRole('button', { name: 'Read more', expanded: false }))
    expect(screen.getByText('The rest')).not.toHaveClass('hidden')
    await userEvent.click(screen.getByRole('button', { name: 'Show less', expanded: true }))
    expect(screen.getByText('The rest')).toHaveClass('hidden')
  })

  it('has no button for one short paragraph, and disappears without a description', () => {
    const { unmount } = renderWithIntl(<ListStory paragraphs={['Short text']} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    unmount()

    const { container } = renderWithIntl(<ListStory paragraphs={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('InspirationAside', () => {
  const action = { isStarting: false, onStart: vi.fn() }

  it('shows the creator, their note and the summary of the list', () => {
    renderWithIntl(
      <InspirationAside
        list={{ title: 'First year', creator: CREATOR, personalNote: 'All I used' }}
        occasion={{ slug: 'birth', label: 'Birth' }}
        summary="3 gifts"
        action={action}
        isHeroPassed={false}
      />,
    )

    const aside = screen.getByRole('complementary')
    expect(aside).toHaveTextContent('a list imagined by ines')
    expect(aside).toHaveTextContent('“All I used”')
    expect(aside).toHaveTextContent('3 gifts')
  })

  it('leaves no trace of a missing creator or note', () => {
    renderWithIntl(
      <InspirationAside
        list={{ title: 'First year', creator: null, personalNote: null }}
        occasion={null}
        summary="3 gifts"
        action={action}
        isHeroPassed={false}
      />,
    )

    expect(screen.queryByText(/imagined by/)).not.toBeInTheDocument()
    expect(screen.queryByText(/“/)).not.toBeInTheDocument()
  })
})
