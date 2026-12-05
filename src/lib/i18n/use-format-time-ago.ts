'use client'

import { useCallback } from 'react'
import { useIntl } from 'react-intl'

const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR
const SECONDS_PER_WEEK = 7 * SECONDS_PER_DAY
const SECONDS_PER_MONTH = 30 * SECONDS_PER_DAY
const SECONDS_PER_YEAR = 365 * SECONDS_PER_DAY
const MILLISECONDS_PER_SECOND = 1000

interface RelativeTimeStep {
  unit: Intl.RelativeTimeFormatUnit
  seconds: number
}

const RELATIVE_TIME_STEPS: readonly RelativeTimeStep[] = [
  { unit: 'year', seconds: SECONDS_PER_YEAR },
  { unit: 'month', seconds: SECONDS_PER_MONTH },
  { unit: 'week', seconds: SECONDS_PER_WEEK },
  { unit: 'day', seconds: SECONDS_PER_DAY },
  { unit: 'hour', seconds: SECONDS_PER_HOUR },
  { unit: 'minute', seconds: SECONDS_PER_MINUTE },
]

export interface TimeAgo {
  value: number
  unit: Intl.RelativeTimeFormatUnit
}

export function getTimeAgo(date: Date, now: number): TimeAgo | null {
  const elapsedSeconds = Math.max(0, (now - date.getTime()) / MILLISECONDS_PER_SECOND)
  const step = RELATIVE_TIME_STEPS.find(({ seconds }) => elapsedSeconds >= seconds)
  if (step === undefined) return null
  return { value: -Math.floor(elapsedSeconds / step.seconds), unit: step.unit }
}

export function getTimeLeft(date: Date, now: number): TimeAgo | null {
  const remainingSeconds = (date.getTime() - now) / MILLISECONDS_PER_SECOND
  const step = RELATIVE_TIME_STEPS.find(({ seconds }) => remainingSeconds >= seconds)
  if (step === undefined) return null
  return { value: Math.round(remainingSeconds / step.seconds), unit: step.unit }
}

export function hasExpired(date: Date, now: number): boolean {
  return date.getTime() <= now
}

export type FormatTimeAgoFn = (timeAgo: TimeAgo) => string

export function useFormatTimeAgo(): FormatTimeAgoFn {
  const intl = useIntl()
  return useCallback<FormatTimeAgoFn>(
    ({ value, unit }) => intl.formatRelativeTime(value, unit, { numeric: 'auto' }),
    [intl],
  )
}

export function useFormatTimeLeft(): FormatTimeAgoFn {
  const intl = useIntl()
  return useCallback<FormatTimeAgoFn>(
    ({ value, unit }) => intl.formatRelativeTime(value, unit, { numeric: 'always' }),
    [intl],
  )
}
