import { ApiError } from '@keimelion/sdk/client'
import { AppPaths } from '@/lib/app-paths'

export const FeedbackTypes = {
  IDEA: 'idea',
  BUG: 'bug',
  FRUSTRATION: 'frustration',
  OTHER: 'other',
} as const

export type FeedbackType = (typeof FeedbackTypes)[keyof typeof FeedbackTypes]

export const FEEDBACK_TYPE_VALUES = Object.values(FeedbackTypes)

export const FeedbackMoods = {
  SAD: 'sad',
  MEH: 'meh',
  HAPPY: 'happy',
} as const

export type FeedbackMood = (typeof FeedbackMoods)[keyof typeof FeedbackMoods]

export const FEEDBACK_MOOD_VALUES = Object.values(FeedbackMoods)

export const FeedbackMoments = {
  FIRST_LIST: 'first_list',
  FIRST_SHARE: 'first_share',
  FIRST_GIFT_FROM_LINK: 'first_gift_from_link',
  RESERVATION: 'reservation',
} as const

export type FeedbackMoment = (typeof FeedbackMoments)[keyof typeof FeedbackMoments]

export const FEEDBACK_MOMENT_VALUES = Object.values(FeedbackMoments)

export interface FeedbackErrorReport {
  status: number | null
  code: string | null
  digest: string | null
}

export interface FeedbackRequest {
  type: FeedbackType
  error: FeedbackErrorReport | null
  search: string | null
  mood: FeedbackMood | null
  moment: FeedbackMoment | null
}

export const FEEDBACK_TYPE_PARAM = 'type'
export const FEEDBACK_SEARCH_PARAM = 'query'

const NOT_FOUND_STATUS = 404

export const DEFAULT_FEEDBACK_REQUEST: FeedbackRequest = {
  type: FeedbackTypes.IDEA,
  error: null,
  search: null,
  mood: null,
  moment: null,
}

export const NOT_FOUND_FEEDBACK_REQUEST: FeedbackRequest = {
  ...DEFAULT_FEEDBACK_REQUEST,
  type: FeedbackTypes.BUG,
  error: { status: NOT_FOUND_STATUS, code: null, digest: null },
}

export function buildBugFeedbackRequest(error: Error | null): FeedbackRequest {
  return { ...DEFAULT_FEEDBACK_REQUEST, type: FeedbackTypes.BUG, error: describeError(error) }
}

export function buildSearchFeedbackRequest(search: string): FeedbackRequest {
  return { ...DEFAULT_FEEDBACK_REQUEST, type: FeedbackTypes.IDEA, search }
}

export function buildFeedbackPath(request: FeedbackRequest): string {
  const query = new URLSearchParams({ [FEEDBACK_TYPE_PARAM]: request.type })
  if (request.search !== null) query.set(FEEDBACK_SEARCH_PARAM, request.search)
  return `${AppPaths.FEEDBACK}?${query.toString()}`
}

function describeError(error: Error | null): FeedbackErrorReport {
  if (error instanceof ApiError) return { status: error.status, code: error.code, digest: null }
  return { status: null, code: null, digest: readDigest(error) }
}

function readDigest(error: Error | null): string | null {
  if (error === null || !('digest' in error)) return null
  return typeof error.digest === 'string' ? error.digest : null
}
