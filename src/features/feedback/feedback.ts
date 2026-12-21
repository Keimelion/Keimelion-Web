import type { FeedbackCreateRequestInput } from '@keimelion/sdk/schemas'
import { AppPaths, isPathWithin } from '@/lib/app-paths'
import { FeedbackMoments, FeedbackMoods, FeedbackTypes } from '@/lib/feedback'
import type {
  FeedbackErrorReport,
  FeedbackMood,
  FeedbackMoment,
  FeedbackRequest,
  FeedbackType,
} from '@/lib/feedback'
import type { Locale } from '@/lib/i18n/locale'
import { stripPathLocale } from '@/lib/i18n/localized-path'

export const FEEDBACK_TITLE_MAX_LENGTH = 60

export const FeedbackPages = {
  HOME: 'home',
  BROWSE: 'browse',
  MY_LISTS: 'my_lists',
  NEW_LIST: 'new_list',
  LIST_EDITOR: 'list_editor',
  PRINT: 'print',
  PROFILE: 'profile',
  PUBLIC_LIST: 'public_list',
  RESERVATION: 'reservation',
  INVITATION: 'invitation',
  ACCOUNT: 'account',
  LEGAL: 'legal',
  FEEDBACK: 'feedback',
  OTHER: 'other',
} as const

export type FeedbackPage = (typeof FeedbackPages)[keyof typeof FeedbackPages]

export const Devices = {
  IPHONE: 'iPhone',
  IPAD: 'iPad',
  ANDROID: 'Android',
  CHROME_OS: 'ChromeOS',
  WINDOWS: 'Windows',
  MAC: 'Mac',
  LINUX: 'Linux',
  OTHER: 'Other',
} as const

export type Device = (typeof Devices)[keyof typeof Devices]

export const Browsers = {
  EDGE: 'Edge',
  FIREFOX: 'Firefox',
  CHROME: 'Chrome',
  SAFARI: 'Safari',
  OTHER: 'Other',
} as const

export type Browser = (typeof Browsers)[keyof typeof Browsers]

export interface DeviceDescription {
  device: Device
  browser: Browser
}

export interface FeedbackEnvironment {
  route: string
  page: FeedbackPage
  device: DeviceDescription
  appVersion: string
  locale: Locale
  theme: string | null
}

export const FeedbackSubmissionKinds = {
  NOTE: 'note',
  MOOD: 'mood',
} as const

export interface NoteSubmission {
  kind: typeof FeedbackSubmissionKinds.NOTE
  request: FeedbackRequest
  type: FeedbackType
  message: string
  answerByEmail: boolean
  email: string | null
}

export interface MoodSubmission {
  kind: typeof FeedbackSubmissionKinds.MOOD
  mood: FeedbackMood
  moment: FeedbackMoment
}

export type FeedbackSubmission = NoteSubmission | MoodSubmission

const PAGE_PREFIXES: readonly (readonly [string, FeedbackPage])[] = [
  [AppPaths.NEW_LIST, FeedbackPages.NEW_LIST],
  [AppPaths.PROFILE, FeedbackPages.PROFILE],
  [AppPaths.BROWSE, FeedbackPages.BROWSE],
  [AppPaths.PUBLIC_LIST, FeedbackPages.PUBLIC_LIST],
  [AppPaths.MANAGE_RESERVATION, FeedbackPages.RESERVATION],
  [AppPaths.ACCEPT_LIST_INVITE, FeedbackPages.INVITATION],
  [AppPaths.LEGAL, FeedbackPages.LEGAL],
  [AppPaths.FEEDBACK, FeedbackPages.FEEDBACK],
  ['/auth', FeedbackPages.ACCOUNT],
]

const PRINT_PATH_SUFFIX = '/print'

const DEVICE_PATTERNS: readonly (readonly [RegExp, Device])[] = [
  [/iPhone|iPod/, Devices.IPHONE],
  [/iPad/, Devices.IPAD],
  [/Android/, Devices.ANDROID],
  [/CrOS/, Devices.CHROME_OS],
  [/Windows/, Devices.WINDOWS],
  [/Macintosh|Mac OS X/, Devices.MAC],
  [/Linux/, Devices.LINUX],
]

const BROWSER_PATTERNS: readonly (readonly [RegExp, Browser])[] = [
  [/Edg(e|A|iOS)?\//, Browsers.EDGE],
  [/Firefox|FxiOS/, Browsers.FIREFOX],
  [/Chrome|CriOS/, Browsers.CHROME],
  [/Safari/, Browsers.SAFARI],
]

const HANDHELD_DEVICES: readonly Device[] = [Devices.IPHONE, Devices.IPAD, Devices.ANDROID]

const MOOD_TITLES: Readonly<Record<FeedbackMood, string>> = {
  [FeedbackMoods.SAD]: 'Sad',
  [FeedbackMoods.MEH]: 'Meh',
  [FeedbackMoods.HAPPY]: 'Happy',
}

const MOMENT_TITLES: Readonly<Record<FeedbackMoment, string>> = {
  [FeedbackMoments.FIRST_LIST]: 'First list',
  [FeedbackMoments.FIRST_SHARE]: 'First share',
  [FeedbackMoments.FIRST_GIFT_FROM_LINK]: 'First gift from a link',
  [FeedbackMoments.RESERVATION]: 'Reservation',
}

export function resolveFeedbackPage(currentPathname: string): FeedbackPage {
  const pathname = stripPathLocale(currentPathname)
  if (pathname === AppPaths.HOME) return FeedbackPages.HOME
  if (pathname === AppPaths.LISTS) return FeedbackPages.MY_LISTS
  const prefixed = PAGE_PREFIXES.find(([prefix]) => isPathWithin(pathname, prefix))
  if (prefixed !== undefined) return prefixed[1]
  if (!isPathWithin(pathname, AppPaths.LISTS)) return FeedbackPages.OTHER
  return pathname.endsWith(PRINT_PATH_SUFFIX) ? FeedbackPages.PRINT : FeedbackPages.LIST_EDITOR
}

export function describeDevice(userAgent: string): DeviceDescription {
  return {
    device: DEVICE_PATTERNS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? Devices.OTHER,
    browser: BROWSER_PATTERNS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? Browsers.OTHER,
  }
}

export function getDeviceTagLabel({ device, browser }: DeviceDescription): string | null {
  if (HANDHELD_DEVICES.includes(device)) return device
  if (browser !== Browsers.OTHER) return browser
  return device === Devices.OTHER ? null : device
}

export function describeErrorShortly(error: FeedbackErrorReport): string | null {
  if (error.status !== null) return String(error.status)
  return error.code
}

export function buildFeedbackPayload(
  submission: FeedbackSubmission,
  environment: FeedbackEnvironment,
): FeedbackCreateRequestInput {
  if (submission.kind === FeedbackSubmissionKinds.MOOD) {
    return buildMoodPayload(submission, environment)
  }
  return buildNotePayload(submission, environment)
}

export function resolveMoodType(mood: FeedbackMood): FeedbackType {
  return mood === FeedbackMoods.SAD ? FeedbackTypes.FRUSTRATION : FeedbackTypes.OTHER
}

function buildMoodPayload(
  { mood, moment }: MoodSubmission,
  environment: FeedbackEnvironment,
): FeedbackCreateRequestInput {
  return {
    title: `${MOOD_TITLES[mood]} · ${MOMENT_TITLES[moment]}`,
    description: `Mood: ${mood} · Moment: ${moment}`,
    context: {
      ...buildEnvironmentContext(resolveMoodType(mood), environment),
      mood,
      moment,
      answerByEmail: false,
    },
  }
}

function buildNotePayload(
  submission: NoteSubmission,
  environment: FeedbackEnvironment,
): FeedbackCreateRequestInput {
  const { request, message } = submission
  const hasMessage = message !== ''
  return {
    title: hasMessage
      ? buildTitleFromMessage(message)
      : buildSilentReportTitle(request, environment),
    description: hasMessage ? message : buildSilentReportDescription(request.error),
    context: {
      ...buildEnvironmentContext(submission.type, environment),
      ...buildRequestContext(request),
      answerByEmail: submission.answerByEmail,
      ...(submission.email === null ? {} : { email: submission.email }),
    },
  }
}

function buildTitleFromMessage(message: string): string {
  const singleLine = message.replace(/\s+/g, ' ').trim()
  return Array.from(singleLine).slice(0, FEEDBACK_TITLE_MAX_LENGTH).join('')
}

function buildSilentReportTitle(
  request: FeedbackRequest,
  environment: FeedbackEnvironment,
): string {
  const errorLabel = request.error === null ? null : describeErrorShortly(request.error)
  const subject = errorLabel === null ? 'Error report' : `Error ${errorLabel}`
  return `${subject} · ${environment.page}`
}

function buildSilentReportDescription(error: FeedbackErrorReport | null): string {
  if (error === null) return 'Report sent without a message.'
  const details = [
    error.status === null ? null : `status ${String(error.status)}`,
    error.code === null ? null : `code ${error.code}`,
    error.digest === null ? null : `digest ${error.digest}`,
  ].filter((detail) => detail !== null)
  if (details.length === 0) return 'Error report sent without a message.'
  return `Error report sent without a message: ${details.join(', ')}.`
}

function buildEnvironmentContext(
  type: FeedbackType,
  environment: FeedbackEnvironment,
): Record<string, unknown> {
  return {
    type,
    route: environment.route,
    page: environment.page,
    device: environment.device.device,
    browser: environment.device.browser,
    appVersion: environment.appVersion,
    locale: environment.locale,
    ...(environment.theme === null ? {} : { theme: environment.theme }),
  }
}

function buildRequestContext(request: FeedbackRequest): Record<string, unknown> {
  return {
    ...(request.mood === null ? {} : { mood: request.mood }),
    ...(request.moment === null ? {} : { moment: request.moment }),
    ...(request.error === null ? {} : { error: compactErrorReport(request.error) }),
    ...(request.search === null ? {} : { search: request.search }),
  }
}

function compactErrorReport(error: FeedbackErrorReport): Record<string, string | number> {
  return {
    ...(error.status === null ? {} : { status: error.status }),
    ...(error.code === null ? {} : { code: error.code }),
    ...(error.digest === null ? {} : { digest: error.digest }),
  }
}
