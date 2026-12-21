import { describe, expect, it } from 'vitest'
import {
  buildBugFeedbackRequest,
  buildSearchFeedbackRequest,
  DEFAULT_FEEDBACK_REQUEST,
  NOT_FOUND_FEEDBACK_REQUEST,
} from '@/lib/feedback'
import type { FeedbackRequest } from '@/lib/feedback'
import {
  buildFeedbackPayload,
  describeDevice,
  FeedbackSubmissionKinds,
  getDeviceTagLabel,
  resolveFeedbackPage,
} from './feedback'
import type { FeedbackEnvironment, NoteSubmission } from './feedback'
import { parseFeedbackPageRequest } from './feedback.input-schemas'

const IPHONE_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const MAC_CHROME_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const ANDROID_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const WINDOWS_EDGE_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'

const ENVIRONMENT: FeedbackEnvironment = {
  route: '/lists/0b9f3a52-6c3e-4c11-9b0f-2f4b9d8f1a10',
  page: 'list_editor',
  device: { device: 'iPhone', browser: 'Safari' },
  appVersion: '1.0.0',
  locale: 'fr',
  theme: 'dark',
}

function buildNote(overrides: Partial<NoteSubmission>): NoteSubmission {
  return {
    kind: FeedbackSubmissionKinds.NOTE,
    request: DEFAULT_FEEDBACK_REQUEST,
    type: 'idea',
    message: 'It would be great to sort gifts by price on the public list.',
    answerByEmail: true,
    email: 'lea@example.com',
    ...overrides,
  }
}

describe('buildFeedbackPayload', () => {
  it('titles a note with its first 60 characters and keeps the whole message', () => {
    const message =
      'It would be great to sort gifts by price on the public list, cheapest first please.'

    const payload = buildFeedbackPayload(buildNote({ message }), ENVIRONMENT)

    expect(payload.title).toBe('It would be great to sort gifts by price on the public list,')
    expect(Array.from(payload.title)).toHaveLength(60)
    expect(payload.description).toBe(message)
  })

  it('keeps the title on one line and never cuts an emoji in half', () => {
    const message = `Love it\n\n${'🎁'.repeat(70)}`

    const payload = buildFeedbackPayload(buildNote({ message }), ENVIRONMENT)

    expect(payload.title).toBe(`Love it ${'🎁'.repeat(52)}`)
  })

  it('sends the page, device, version, locale, theme and the reply email as context', () => {
    const payload = buildFeedbackPayload(buildNote({}), ENVIRONMENT)

    expect(payload.context).toEqual({
      type: 'idea',
      route: '/lists/0b9f3a52-6c3e-4c11-9b0f-2f4b9d8f1a10',
      page: 'list_editor',
      device: 'iPhone',
      browser: 'Safari',
      appVersion: '1.0.0',
      locale: 'fr',
      theme: 'dark',
      answerByEmail: true,
      email: 'lea@example.com',
    })
  })

  it('leaves the email out when the sender does not want an answer', () => {
    const payload = buildFeedbackPayload(
      buildNote({ answerByEmail: false, email: null }),
      ENVIRONMENT,
    )

    expect(payload.context).toMatchObject({ answerByEmail: false })
    expect(payload.context).not.toHaveProperty('email')
  })

  it('attaches the search of an empty Browse result', () => {
    const payload = buildFeedbackPayload(
      buildNote({ request: buildSearchFeedbackRequest('purple yak') }),
      { ...ENVIRONMENT, route: '/browse', page: 'browse' },
    )

    expect(payload.context).toMatchObject({ type: 'idea', search: 'purple yak', route: '/browse' })
  })

  it('titles a one-tap face with the mood and the moment, typed by mood', () => {
    const happy = buildFeedbackPayload(
      { kind: FeedbackSubmissionKinds.MOOD, mood: 'happy', moment: 'first_list' },
      ENVIRONMENT,
    )
    const sad = buildFeedbackPayload(
      { kind: FeedbackSubmissionKinds.MOOD, mood: 'sad', moment: 'reservation' },
      ENVIRONMENT,
    )

    expect(happy).toMatchObject({
      title: 'Happy · First list',
      description: 'Mood: happy · Moment: first_list',
      context: { type: 'other', mood: 'happy', moment: 'first_list', answerByEmail: false },
    })
    expect(sad).toMatchObject({ title: 'Sad · Reservation', context: { type: 'frustration' } })
    expect(happy.context).not.toHaveProperty('email')
  })

  it('still sends a readable report when an error is reported without a message', () => {
    const request: FeedbackRequest = {
      ...DEFAULT_FEEDBACK_REQUEST,
      type: 'bug',
      error: { status: 503, code: 'INTERNAL_ERROR', digest: null },
    }

    const payload = buildFeedbackPayload(
      buildNote({ request, type: 'bug', message: '', answerByEmail: false, email: null }),
      { ...ENVIRONMENT, route: '/lists', page: 'my_lists' },
    )

    expect(payload.title).toBe('Error 503 · my_lists')
    expect(payload.description).toBe(
      'Error report sent without a message: status 503, code INTERNAL_ERROR.',
    )
    expect(payload.context).toMatchObject({ error: { status: 503, code: 'INTERNAL_ERROR' } })
  })

  it('reports a route error by its digest only', () => {
    const error = Object.assign(new Error('Cannot read properties of null'), { digest: '4217' })

    const payload = buildFeedbackPayload(
      buildNote({ request: buildBugFeedbackRequest(error), type: 'bug', message: '' }),
      ENVIRONMENT,
    )

    expect(payload.context).toMatchObject({ error: { digest: '4217' } })
    expect(JSON.stringify(payload)).not.toContain('Cannot read properties')
  })

  it('reports a missing page as a 404', () => {
    const payload = buildFeedbackPayload(
      buildNote({ request: NOT_FOUND_FEEDBACK_REQUEST, type: 'bug', message: '' }),
      { ...ENVIRONMENT, route: '/wishlist', page: 'other' },
    )

    expect(payload.title).toBe('Error 404 · other')
  })
})

describe('resolveFeedbackPage', () => {
  it.each([
    ['/', 'home'],
    ['/browse', 'browse'],
    ['/fr/browse', 'browse'],
    ['/en', 'home'],
    ['/lists', 'my_lists'],
    ['/lists/new', 'new_list'],
    ['/lists/abc', 'list_editor'],
    ['/lists/abc/print', 'print'],
    ['/profile/reservations', 'profile'],
    ['/l/lea-axel', 'public_list'],
    ['/r/7f2c', 'reservation'],
    ['/invites/accept', 'invitation'],
    ['/auth/login', 'account'],
    ['/legal', 'legal'],
    ['/wishlist', 'other'],
  ])('names %s as %s', (pathname, page) => {
    expect(resolveFeedbackPage(pathname)).toBe(page)
  })
})

describe('describeDevice', () => {
  it.each([
    [IPHONE_USER_AGENT, { device: 'iPhone', browser: 'Safari' }, 'iPhone'],
    [ANDROID_USER_AGENT, { device: 'Android', browser: 'Chrome' }, 'Android'],
    [MAC_CHROME_USER_AGENT, { device: 'Mac', browser: 'Chrome' }, 'Chrome'],
    [WINDOWS_EDGE_USER_AGENT, { device: 'Windows', browser: 'Edge' }, 'Edge'],
    ['', { device: 'Other', browser: 'Other' }, null],
  ])('keeps only a coarse device and browser', (userAgent, description, tagLabel) => {
    expect(describeDevice(userAgent)).toEqual(description)
    expect(getDeviceTagLabel(describeDevice(userAgent))).toBe(tagLabel)
  })
})

describe('parseFeedbackPageRequest', () => {
  it('opens the page on the asked type with the search', () => {
    expect(parseFeedbackPageRequest({ type: 'idea', query: ' purple yak ' })).toEqual({
      ...DEFAULT_FEEDBACK_REQUEST,
      search: 'purple yak',
    })
  })

  it('falls back to an idea without search on unknown parameters', () => {
    expect(parseFeedbackPageRequest({ type: 'spam', query: '' })).toEqual(DEFAULT_FEEDBACK_REQUEST)
  })
})
