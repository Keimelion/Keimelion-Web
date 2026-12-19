import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  buildBugFeedbackRequest,
  buildSearchFeedbackRequest,
  closeFeedback,
  useFeedbackLauncher,
} from '@/lib/feedback'
import { FeedbackLink } from './feedback-link'

afterEach(() => {
  closeFeedback()
})

describe('FeedbackLink', () => {
  it('points to the feedback page so it works before the app is interactive', () => {
    render(
      <FeedbackLink request={buildSearchFeedbackRequest('purple yak')} className="">
        Tell us
      </FeedbackLink>,
    )

    expect(screen.getByRole('link', { name: 'Tell us' })).toHaveAttribute(
      'href',
      '/feedback?type=idea&query=purple+yak',
    )
  })

  it('opens the feedback sheet in place with the request', async () => {
    const user = userEvent.setup()
    const request = buildBugFeedbackRequest(null)
    render(
      <FeedbackLink request={request} className="">
        Tell us what happened
      </FeedbackLink>,
    )

    await user.click(screen.getByRole('link', { name: 'Tell us what happened' }))

    expect(useFeedbackLauncher.getState().latest?.request).toEqual(request)
  })
})
