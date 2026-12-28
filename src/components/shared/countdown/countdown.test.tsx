import { act, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toCalendarDate } from '@/lib/calendar-date'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { renderWithIntl } from '@/test/test-utils'
import { Countdown } from './countdown'
import { forgetCountdownClaims } from './countdown-memory'
import { toCalendarDayKey } from './countdown-state'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const EVENT_DAY = new Date(2027, 5, 14)
const EVENT_DATE = toCalendarDate(EVENT_DAY)
const KICKER = "we're getting married!"
const TITLE = "Léa & Axel's wedding"
const ROLL_TIMEOUT_MS = 4000
const ASIDE = 'SAT JUNE 14'

function daysBefore(days: number): Date {
  return new Date(2027, 5, 14 - days)
}

function renderCountdown(date: Date | null, today: Date | null): ReturnType<typeof renderWithIntl> {
  return renderWithIntl(
    <Countdown date={date} today={today} occasionKicker={KICKER} aside={<span>{ASIDE}</span>}>
      <h3>{TITLE}</h3>
    </Countdown>,
  )
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  reducedMotionPreference.isReduced = false
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Countdown', () => {
  it('shows digit tiles under the occasion kicker more than 7 days ahead', () => {
    renderCountdown(EVENT_DATE, daysBefore(209))

    expect(screen.getByText(KICKER)).toBeInTheDocument()
    expect(screen.getByText('209 days to go')).toBeInTheDocument()
    expect(screen.getAllByText('9')).not.toHaveLength(0)
    expect(screen.getByText(ASIDE)).toBeInTheDocument()
  })

  it('leaves the kicker out when the page shows it elsewhere', () => {
    renderWithIntl(
      <Countdown date={EVENT_DATE} today={daysBefore(3)} occasionKicker={null} aside={null}>
        {null}
      </Countdown>,
    )

    expect(screen.getByText('3 days to go')).toBeInTheDocument()
    expect(screen.queryByText('almost there!')).not.toBeInTheDocument()
  })

  it('switches the kicker to "almost there!" 7 days or less ahead', () => {
    renderCountdown(EVENT_DATE, daysBefore(3))

    expect(screen.getByText('almost there!')).toBeInTheDocument()
    expect(screen.getByText('3 days to go')).toBeInTheDocument()
    expect(screen.queryByText(KICKER)).not.toBeInTheDocument()
  })

  it('shows the word and the bow the day before', () => {
    renderCountdown(EVENT_DATE, daysBefore(1))

    expect(screen.getByText('see you tomorrow!')).toBeInTheDocument()
    expect(screen.getByText('Tomorrow')).toBeInTheDocument()
    expect(screen.getByText(ASIDE)).toBeInTheDocument()
  })

  it('celebrates with confetti once per visit on the day itself', () => {
    const { unmount } = renderCountdown(EVENT_DATE, EVENT_DAY)

    expect(screen.getByText("it's the big day!")).toBeInTheDocument()
    expect(screen.getByText('Today, June 14')).toBeInTheDocument()
    expect(screen.queryByText(ASIDE)).not.toBeInTheDocument()
    expect(screen.getByTestId('confetti')).toBeInTheDocument()

    unmount()
    renderCountdown(EVENT_DATE, EVENT_DAY)

    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
  })

  it('skips the confetti when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    renderCountdown(EVENT_DATE, EVENT_DAY)

    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
  })

  it('thanks everyone after the day', () => {
    renderCountdown(EVENT_DATE, daysBefore(-2))

    expect(screen.getByText('thank you all!')).toBeInTheDocument()
    expect(
      screen.getByText('The big day was June 14. You can still offer a gift: the list stays open.'),
    ).toBeInTheDocument()
  })

  it('renders no countdown without a date', () => {
    renderCountdown(null, daysBefore(3))

    expect(screen.getByText(KICKER)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: TITLE })).toBeInTheDocument()
    expect(screen.queryByText(/days to go/)).not.toBeInTheDocument()
  })

  it('rolls every digit like a flap board, only once a day', () => {
    const { unmount } = renderCountdown(EVENT_DATE, daysBefore(209))
    expect(screen.getAllByTestId('flap')).toHaveLength(3)

    unmount()
    renderCountdown(EVENT_DATE, daysBefore(209))

    expect(screen.queryByTestId('flap')).not.toBeInTheDocument()
  })

  it('stops rolling on the days left', async () => {
    renderCountdown(EVENT_DATE, daysBefore(3))

    await waitFor(
      () => {
        expect(screen.queryByTestId('flap')).not.toBeInTheDocument()
      },
      { timeout: ROLL_TIMEOUT_MS },
    )
    expect(screen.getAllByText('3')).toHaveLength(2)
  })

  it('shows the days left at once when motion is reduced', () => {
    reducedMotionPreference.isReduced = true
    renderCountdown(EVENT_DATE, daysBefore(209))

    expect(screen.queryByTestId('flap')).not.toBeInTheDocument()
  })

  it('reads the visitor clock when no day is injected', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(daysBefore(3))
    act(() => {
      renderCountdown(EVENT_DATE, null)
    })

    expect(screen.getByText('3 days to go')).toBeInTheDocument()
  })

  it('celebrates again once its claims are forgotten', () => {
    const { unmount } = renderCountdown(EVENT_DATE, EVENT_DAY)
    unmount()

    forgetCountdownClaims(toCalendarDayKey(EVENT_DAY))
    renderCountdown(EVENT_DATE, EVENT_DAY)

    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })
})
