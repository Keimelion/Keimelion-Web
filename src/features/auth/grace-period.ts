const MS_PER_DAY = 24 * 60 * 60 * 1000
const LAST_GRACE_DAY = 1

export function countGraceDaysLeft(deadline: Date, now: number): number {
  return Math.max(LAST_GRACE_DAY, Math.ceil((deadline.getTime() - now) / MS_PER_DAY))
}

export function isLastGraceDay(daysLeft: number): boolean {
  return daysLeft === LAST_GRACE_DAY
}
