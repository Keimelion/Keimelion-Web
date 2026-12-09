import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import type {
  FeedbackCreateRequestInput,
  FeedbackCreateResponseParsed,
} from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildBugFeedbackRequest,
  closeFeedback,
  DEFAULT_FEEDBACK_REQUEST,
  openFeedback,
  useFeedbackLauncher,
} from '@/lib/feedback'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { FeedbackHost } from './components/feedback-host'
import { FeedbackTab } from './components/feedback-tab'
import { FeedbackMomentCard } from './components/feedback-moment-card'
import { ReservationFeedback } from './components/reservation-feedback'
import { askAboutMoment, clearPendingMoment } from './feedback-moments'

const feedbackApi = vi.hoisted(() => ({
  sendFeedback:
    vi.fn<(input: FeedbackCreateRequestInput) => Promise<FeedbackCreateResponseParsed>>(),
}))
vi.mock('@/data-access/feedback/feedback.api', () => feedbackApi)

const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn() }))
vi.mock('@/data-access/users/users.api', () => usersApi)

const navigation = vi.hoisted(() => ({ pathname: '/lists/0b9f3a52' }))
vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const IPHONE_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const LEA_ID = '6f1c2b8e-4c1d-4f7a-9a51-1d2e3f4a5b6c'
const SENT_FEEDBACK: FeedbackCreateResponseParsed = {
  feedback: {
    id: '1d2e3f4a-5b6c-4f1c-9b8e-6f1c2b8e4c1d',
    userId: null,
    title: 'Sent',
    description: 'Sent',
    context: null,
    status: 'open',
    createdAt: new Date('2026-12-05T10:00:00Z'),
    updatedAt: new Date('2026-12-05T10:00:00Z'),
  },
}

function signInAsNewLea(): void {
  signInAsLea()
  usersApi.fetchCurrentUser.mockResolvedValue({ createdAt: new Date() })
}

function signInAsLea(): void {
  localStorage.setItem(
    'keimelion_user',
    JSON.stringify({
      id: LEA_ID,
      email: 'lea@example.com',
      username: 'Léa',
      role: 'user',
      emailVerificationDeadlineAt: null,
    }),
  )
}

function lastSentPayload(): FeedbackCreateRequestInput | undefined {
  return feedbackApi.sendFeedback.mock.lastCall?.[0]
}

beforeEach(() => {
  localStorage.clear()
  reducedMotionPreference.isReduced = true
  navigation.pathname = '/lists/0b9f3a52'
  mockDesktopViewport(false)
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE_USER_AGENT)
  feedbackApi.sendFeedback.mockResolvedValue(SENT_FEEDBACK)
  clearPendingMoment()
})

afterEach(() => {
  act(() => {
    closeFeedback()
  })
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  feedbackApi.sendFeedback.mockReset()
})

async function openSheet(request = DEFAULT_FEEDBACK_REQUEST): Promise<HTMLElement> {
  renderWithQueryClient(<FeedbackHost />)
  act(() => {
    openFeedback(request)
  })
  return screen.findByRole('dialog')
}

describe('feedback sheet', () => {
  it('shows the four kinds, the message, what is sent along and the reply toggle', async () => {
    signInAsLea()
    const sheet = await openSheet()

    expect(sheet).toHaveAccessibleName(/we read everything\s*Tell us anything/)
    const kinds = within(sheet).getByRole('radiogroup', { name: 'Kind of feedback' })
    expect(
      within(kinds)
        .getAllByRole('radio')
        .map((chip) => chip.textContent),
    ).toEqual(['Idea', 'Bug', 'Frustration', 'Other'])
    expect(within(kinds).getByRole('radio', { name: 'Idea' })).toBeChecked()
    expect(within(sheet).getByRole('textbox', { name: 'Your message' })).toBeInTheDocument()
    expect(within(sheet).getByText('List editor · iPhone · v')).toBeInTheDocument()
    expect(within(sheet).getByText('sent along')).toBeInTheDocument()
    const answer = within(sheet).getByRole('switch', { name: 'Answer me by email' })
    expect(answer).toBeChecked()
    expect(answer).toHaveAccessibleDescription('lea@example.com')
    expect(within(sheet).queryByRole('textbox', { name: /Your email/ })).not.toBeInTheDocument()
  })

  it('sends the note with the account email, then thanks the user by name', async () => {
    signInAsLea()
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.click(within(sheet).getByRole('radio', { name: 'Frustration' }))
    await user.type(
      within(sheet).getByRole('textbox', { name: 'Your message' }),
      'The share link is hard to find',
    )
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('Thank you, Léa')).toBeVisible()
    expect(
      screen.getByText(
        "We read every note. We'll write back to lea@example.com if there's a question.",
      ),
    ).toBeInTheDocument()
    expect(lastSentPayload()).toEqual({
      title: 'The share link is hard to find',
      description: 'The share link is hard to find',
      context: expect.objectContaining({
        type: 'frustration',
        route: '/lists/0b9f3a52',
        page: 'list_editor',
        device: 'iPhone',
        answerByEmail: true,
        email: 'lea@example.com',
      }) as unknown,
    })
  })

  it('keeps the account email out when the user does not want an answer', async () => {
    signInAsLea()
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.click(within(sheet).getByRole('switch', { name: 'Answer me by email' }))
    await user.type(within(sheet).getByRole('textbox', { name: 'Your message' }), 'Lovely app')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('We read every note.')).toBeInTheDocument()
    expect(lastSentPayload()?.context).toMatchObject({ answerByEmail: false })
    expect(lastSentPayload()?.context).not.toHaveProperty('email')
  })

  it('asks a guest for an optional email and checks it', async () => {
    const user = userEvent.setup()
    const sheet = await openSheet()

    expect(within(sheet).queryByRole('switch')).not.toBeInTheDocument()
    const email = within(sheet).getByRole('textbox', { name: 'Your email (optional)' })
    await user.type(within(sheet).getByRole('textbox', { name: 'Your message' }), 'Nice')
    await user.type(email, 'camille@')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await within(sheet).findByText("This email doesn't look right.")).toBeInTheDocument()
    expect(feedbackApi.sendFeedback).not.toHaveBeenCalled()

    await user.type(email, 'example.com')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('Thank you!')).toBeInTheDocument()
    expect(lastSentPayload()?.context).toMatchObject({
      answerByEmail: true,
      email: 'camille@example.com',
    })
  })

  it('needs a few words, unless an error is attached', async () => {
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await within(sheet).findByText('Write a few words first.')).toBeInTheDocument()
    expect(feedbackApi.sendFeedback).not.toHaveBeenCalled()
  })

  it('opens on Bug with the error attached and lets the user send without writing', async () => {
    const user = userEvent.setup()
    const error = new ApiError({
      status: 503,
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Unavailable',
      metadata: {},
    })
    navigation.pathname = '/lists'
    const sheet = await openSheet(buildBugFeedbackRequest(error))

    expect(sheet).toHaveAccessibleName(/sorry about that\s*What happened\?/)
    expect(within(sheet).getByRole('radio', { name: 'Bug' })).toBeChecked()
    expect(within(sheet).getByPlaceholderText('What were you doing? (optional)')).toBeVisible()
    expect(within(sheet).getByText('Error 503 · My space · iPhone')).toBeInTheDocument()
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    await screen.findByText('Thank you!')
    expect(lastSentPayload()).toMatchObject({
      title: 'Error 503 · my_lists',
      context: { type: 'bug', error: { status: 503, code: ErrorCode.INTERNAL_ERROR } },
    })
  })

  it('explains a rate limit without losing the note', async () => {
    feedbackApi.sendFeedback.mockRejectedValue(
      new ApiError({
        status: 429,
        code: ErrorCode.RATE_LIMIT_EXCEEDED,
        message: 'Slow down',
        metadata: {},
      }),
    )
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.type(
      within(sheet).getByRole('textbox', { name: 'Your message' }),
      'Third note in a minute',
    )
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await within(sheet).findByRole('alert')).toHaveTextContent(
      "That's a lot of notes at once. Wait a minute, then send it again.",
    )
    expect(within(sheet).getByRole('textbox', { name: 'Your message' })).toHaveValue(
      'Third note in a minute',
    )
  })

  it('folds the note into a plane before thanking, unless motion is reduced', async () => {
    reducedMotionPreference.isReduced = false
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.type(within(sheet).getByRole('textbox', { name: 'Your message' }), 'Hello')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await screen.findByRole('status')).toHaveStyle({ opacity: '0' })
    expect(screen.getByTestId('sent-plane').querySelector('rect')).not.toBeNull()
  })

  it('shows the thanks at once when motion is reduced', async () => {
    const user = userEvent.setup()
    const sheet = await openSheet()

    await user.type(within(sheet).getByRole('textbox', { name: 'Your message' }), 'Hello')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    expect(await screen.findByRole('status')).not.toHaveStyle({ opacity: '0' })
    expect(screen.getByTestId('sent-plane').querySelector('rect')).toBeNull()
  })
})

describe('feedback popover on desktop', () => {
  it('opens next to the tab without blocking the page, and closes', async () => {
    mockDesktopViewport(true)
    signInAsLea()
    usersApi.fetchCurrentUser.mockResolvedValue({ createdAt: new Date('2020-01-01') })
    const user = userEvent.setup()
    renderWithQueryClient(
      <>
        <FeedbackTab />
        <FeedbackHost />
      </>,
    )

    const tab = screen.getByRole('button', { name: 'Feedback' })
    await user.click(tab)

    const popover = await screen.findByRole('dialog', { name: /Tell us anything/ })
    expect(popover).not.toHaveAttribute('aria-modal')
    expect(tab).toHaveAttribute('aria-expanded', 'true')
    expect(within(popover).getByRole('button', { name: 'Send' })).toBeInTheDocument()

    await user.click(tab)
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(useFeedbackLauncher.getState().isOpen).toBe(false)
  })
})

function ReserveDialog(): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(true)
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogTitle>Reserved</DialogTitle>
        <DialogDescription>Thanks for reserving</DialogDescription>
      </DialogContent>
    </Dialog>
  )
}

describe('feedback opened over a dialog on desktop', () => {
  it('keeps the dialog behind open while the user writes', async () => {
    mockDesktopViewport(true)
    signInAsLea()
    usersApi.fetchCurrentUser.mockResolvedValue({ createdAt: new Date('2020-01-01') })
    const user = userEvent.setup()
    renderWithQueryClient(
      <>
        <ReserveDialog />
        <FeedbackHost />
      </>,
    )

    act(() => {
      openFeedback(DEFAULT_FEEDBACK_REQUEST)
    })
    const popover = await screen.findByRole('dialog', { name: /Tell us anything/ })
    await user.click(within(popover).getByRole('textbox', { name: 'Your message' }))
    await user.keyboard('Hard to find')

    expect(screen.getByText('Thanks for reserving')).toBeInTheDocument()
    expect(within(popover).getByRole('textbox', { name: 'Your message' })).toHaveValue(
      'Hard to find',
    )
  })
})

describe('feedback while sending', () => {
  it('stays open until the note is sent', async () => {
    signInAsLea()
    let finishSending = (): void => undefined
    feedbackApi.sendFeedback.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishSending = () => {
            resolve(SENT_FEEDBACK)
          }
        }),
    )
    const user = userEvent.setup()
    const sheet = await openSheet()
    await user.type(within(sheet).getByRole('textbox', { name: 'Your message' }), 'Lovely app')
    await user.click(within(sheet).getByRole('button', { name: 'Send' }))

    await user.keyboard('{Escape}')
    expect(useFeedbackLauncher.getState().isOpen).toBe(true)

    act(() => {
      finishSending()
    })
    expect(await screen.findByText('Thank you, Léa')).toBeInTheDocument()
  })
})

describe('one-tap faces', () => {
  it('asks after a first time, sends the mood with one tap, thanks and leaves', async () => {
    signInAsNewLea()
    const user = userEvent.setup()
    renderWithQueryClient(<FeedbackMomentCard />)

    act(() => {
      askAboutMoment('first_list')
    })
    const card = await screen.findByRole(
      'region',
      { name: 'How was creating your list?' },
      {
        timeout: 3000,
      },
    )
    await user.click(within(card).getByRole('button', { name: 'Happy face' }))

    expect(within(card).getByRole('status')).toHaveTextContent('thanks, noted!')
    expect(lastSentPayload()).toMatchObject({
      title: 'Happy · First list',
      context: { type: 'other', mood: 'happy', moment: 'first_list' },
    })
    await waitFor(
      () => {
        expect(screen.queryByRole('region')).not.toBeInTheDocument()
      },
      { timeout: 3000 },
    )
  })

  it('opens the sheet on Frustration after a sad face', async () => {
    signInAsNewLea()
    const user = userEvent.setup()
    renderWithQueryClient(
      <>
        <FeedbackMomentCard />
        <FeedbackHost />
      </>,
    )

    act(() => {
      askAboutMoment('first_share')
    })
    const card = await screen.findByRole(
      'region',
      { name: 'How was sharing your list?' },
      {
        timeout: 3000,
      },
    )
    await user.click(within(card).getByRole('button', { name: 'Sad face' }))

    const sheet = await screen.findByRole('dialog')
    expect(within(sheet).getByRole('radio', { name: 'Frustration' })).toBeChecked()
    expect(lastSentPayload()).toMatchObject({ title: 'Sad · First share' })
  })

  it('asks a guest after reserving, under the cancel block', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(<ReservationFeedback />)

    expect(screen.getByRole('status')).toHaveTextContent('Was reserving easy?')
    await user.click(
      within(screen.getByRole('group', { name: 'Was reserving easy?' })).getByRole('button', {
        name: 'Neutral face',
      }),
    )

    expect(screen.getByRole('status')).toHaveTextContent('Thanks, noted!')
    expect(lastSentPayload()).toMatchObject({
      title: 'Meh · Reservation',
      context: { mood: 'meh', moment: 'reservation', answerByEmail: false },
    })
  })
})
