import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScrollSpyNav } from './scroll-spy-nav'

type ObserverCallback = () => void

const observerCallbacks: ObserverCallback[] = []
const scrollIntoView = vi.fn()

const ABOVE_READING_LINE = 10
const BELOW_READING_LINE = 900

const SECTIONS = [
  { id: 'account', label: 'Account', icon: null, path: null },
  { id: 'appearance', label: 'Appearance', icon: null, path: null },
]

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: ObserverCallback) {
        observerCallbacks.push(callback)
      }
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
  Element.prototype.scrollIntoView = scrollIntoView
})

afterEach(() => {
  vi.unstubAllGlobals()
  observerCallbacks.length = 0
  scrollIntoView.mockClear()
  window.history.replaceState(null, '', '/')
})

function placeSectionTop(sectionId: string, top: number): void {
  const section = document.getElementById(sectionId)
  if (section === null) throw new Error(`Section ${sectionId} not rendered`)
  section.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: top, width: 0, height: 0 })
}

function reportScroll(): void {
  act(() => {
    observerCallbacks.at(-1)?.()
  })
}

function renderNav(initialSectionId: string | null = null): void {
  render(
    <>
      <ScrollSpyNav
        label="Profile"
        sections={SECTIONS}
        initialSectionId={initialSectionId}
        trailing={<a href="#feedback">Send feedback</a>}
      />
      <section id="account">Account section</section>
      <section id="appearance">Appearance section</section>
    </>,
  )
}

describe('ScrollSpyNav', () => {
  it('marks the first section as current and keeps the trailing slot', () => {
    renderNav()

    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(screen.getByRole('link', { name: 'Send feedback' })).toBeInTheDocument()
  })

  it('follows the last section that passed the reading line', () => {
    renderNav()

    placeSectionTop('account', -400)
    placeSectionTop('appearance', ABOVE_READING_LINE)
    reportScroll()

    expect(screen.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(screen.getByRole('link', { name: 'Account' })).not.toHaveAttribute('aria-current')
  })

  it('keeps a clicked section until the reader scrolls by hand', async () => {
    const user = userEvent.setup()
    renderNav()
    placeSectionTop('account', ABOVE_READING_LINE)
    placeSectionTop('appearance', BELOW_READING_LINE)

    await user.click(screen.getByRole('link', { name: 'Appearance' }))
    reportScroll()
    expect(screen.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )

    fireEvent.wheel(window)
    reportScroll()
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('scrolls to a section on click', async () => {
    const user = userEvent.setup()
    renderNav()

    await user.click(screen.getByRole('link', { name: 'Appearance' }))

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(screen.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(window.location.hash).toBe('#appearance')
  })

  it('replaces the URL with the section path when the section has its own page', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/legal/cookies')
    render(
      <>
        <ScrollSpyNav
          label="Legal"
          sections={[
            { id: 'cookies', label: 'Cookies', icon: null, path: '/legal/cookies' },
            { id: 'privacy', label: 'Privacy', icon: null, path: '/legal/privacy' },
          ]}
          initialSectionId={null}
          trailing={null}
        />
        <section id="cookies">Cookies section</section>
        <section id="privacy">Privacy section</section>
      </>,
    )

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/legal/privacy')
    await user.click(screen.getByRole('link', { name: 'Privacy' }))

    expect(window.location.pathname).toBe('/legal/privacy')
    expect(window.location.hash).toBe('')
  })

  it('scrolls to the initial section only once, even when it is withdrawn and restored', () => {
    const navigation = (initialSectionId: string | null): React.JSX.Element => (
      <>
        <ScrollSpyNav
          label="Profile"
          sections={SECTIONS}
          initialSectionId={initialSectionId}
          trailing={null}
        />
        <section id="account">Account section</section>
        <section id="appearance">Appearance section</section>
      </>
    )
    const { rerender } = render(navigation('appearance'))
    expect(scrollIntoView).toHaveBeenCalledTimes(1)

    rerender(navigation(null))
    rerender(navigation('appearance'))

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('scrolls to the section named in the link fragment on arrival', () => {
    window.history.replaceState(null, '', '/#appearance')

    renderNav()

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    expect(screen.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('scrolls to the initial section on arrival when the link has no fragment', () => {
    renderNav('appearance')

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    expect(screen.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('prefers the link fragment over the initial section', () => {
    window.history.replaceState(null, '', '/#account')

    renderNav('appearance')

    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('ignores a malformed link fragment instead of crashing', () => {
    window.history.replaceState(null, '', '/#%E0%A4%A')

    renderNav()

    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('lets the reading position take over after a press anywhere on the page', async () => {
    const user = userEvent.setup()
    renderNav()
    placeSectionTop('account', ABOVE_READING_LINE)
    placeSectionTop('appearance', BELOW_READING_LINE)

    await user.click(screen.getByRole('link', { name: 'Appearance' }))
    fireEvent.pointerDown(window)
    reportScroll()

    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })
})
