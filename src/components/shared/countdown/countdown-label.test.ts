import { describe, expect, it } from 'vitest'
import { getCountdownLabel } from './countdown-label'

const TODAY = new Date(2026, 10, 17)

function label(eventDay: Date, isDueDate = false): ReturnType<typeof getCountdownLabel> {
  return getCountdownLabel({ eventDay, today: TODAY, isDueDate })
}

describe('getCountdownLabel', () => {
  it('counts the days while the event is less than a year away', () => {
    expect(label(new Date(2027, 5, 14))).toEqual({
      id: 'common.countdown_label.in_days',
      values: { count: 209 },
    })
    expect(label(new Date(2026, 10, 19))).toEqual({
      id: 'common.countdown_label.in_days',
      values: { count: 2 },
    })
  })

  it('counts whole months once the event is a year away or more', () => {
    expect(label(new Date(2027, 10, 17))).toEqual({
      id: 'common.countdown_label.in_months',
      values: { count: 12 },
    })
    expect(label(new Date(2028, 0, 16))).toEqual({
      id: 'common.countdown_label.in_months',
      values: { count: 13 },
    })
  })

  it('switches to months on the calendar year, across a leap day', () => {
    const today = new Date(2027, 2, 1)
    expect(getCountdownLabel({ eventDay: new Date(2028, 1, 28), today, isDueDate: false })).toEqual(
      { id: 'common.countdown_label.in_days', values: { count: 364 } },
    )
    expect(getCountdownLabel({ eventDay: new Date(2028, 1, 29), today, isDueDate: false })).toEqual(
      { id: 'common.countdown_label.in_days', values: { count: 365 } },
    )
    expect(getCountdownLabel({ eventDay: new Date(2028, 2, 1), today, isDueDate: false })).toEqual({
      id: 'common.countdown_label.in_months',
      values: { count: 12 },
    })
  })

  it('says tomorrow and today', () => {
    expect(label(new Date(2026, 10, 18))?.id).toBe('common.countdown_label.tomorrow')
    expect(label(new Date(2026, 10, 17))?.id).toBe('common.countdown_label.today')
  })

  it('gives the month of a due date instead of a count', () => {
    const dueDay = new Date(2027, 4, 20)
    expect(label(dueDay, true)).toEqual({
      id: 'common.countdown_label.due_in',
      values: { date: dueDay.getTime() },
    })
  })

  it('shows nothing once the day has passed', () => {
    expect(label(new Date(2026, 10, 16))).toBeNull()
    expect(label(new Date(2026, 10, 16), true)).toBeNull()
  })
})
