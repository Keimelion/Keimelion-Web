import type { MessageId } from '@/lib/i18n/messages'
import { CountdownPhases, getCountdownState } from './countdown-state'

export interface CountdownLabel {
  id: MessageId
  values: Record<string, number>
}

interface CountdownLabelInput {
  eventDay: Date
  today: Date
  isDueDate: boolean
}

const MONTHS_PER_YEAR = 12

export function getCountdownLabel({
  eventDay,
  today,
  isDueDate,
}: CountdownLabelInput): CountdownLabel | null {
  const { phase, daysLeft } = getCountdownState(eventDay, today)
  if (phase === CountdownPhases.PAST) return null
  if (isDueDate) {
    return { id: 'common.countdown_label.due_in', values: { date: eventDay.getTime() } }
  }
  if (phase === CountdownPhases.TODAY) return { id: 'common.countdown_label.today', values: {} }
  if (phase === CountdownPhases.TOMORROW) {
    return { id: 'common.countdown_label.tomorrow', values: {} }
  }
  const monthsLeft = countWholeMonthsBetween(today, eventDay)
  if (monthsLeft < MONTHS_PER_YEAR) {
    return { id: 'common.countdown_label.in_days', values: { count: daysLeft } }
  }
  return { id: 'common.countdown_label.in_months', values: { count: monthsLeft } }
}

function countWholeMonthsBetween(start: Date, end: Date): number {
  const monthDifference =
    (end.getFullYear() - start.getFullYear()) * MONTHS_PER_YEAR + end.getMonth() - start.getMonth()
  return end.getDate() < start.getDate() ? monthDifference - 1 : monthDifference
}
