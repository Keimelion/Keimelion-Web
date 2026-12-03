import { ReserveSteps } from '@/features/reserve/hooks/use-reserve-flow'
import type { ReserveStep } from '@/features/reserve/hooks/use-reserve-flow'

export const ReserveViews = {
  CHOICE: 'choice',
  GUEST_MOBILE: 'guest-mobile',
  GUEST_DESKTOP: 'guest-desktop',
  SIGNED_IN: 'signed-in',
  DONE: 'done',
  CONFLICT: 'conflict',
} as const

export type ReserveView = (typeof ReserveViews)[keyof typeof ReserveViews]

interface ReserveViewInput {
  step: ReserveStep
  isSignedIn: boolean
  isDesktop: boolean
}

export function resolveReserveView({ step, isSignedIn, isDesktop }: ReserveViewInput): ReserveView {
  if (step === ReserveSteps.DONE) return ReserveViews.DONE
  if (step === ReserveSteps.CONFLICT) return ReserveViews.CONFLICT
  if (isSignedIn) return ReserveViews.SIGNED_IN
  if (isDesktop) return ReserveViews.GUEST_DESKTOP
  if (step === ReserveSteps.GUEST) return ReserveViews.GUEST_MOBILE
  return ReserveViews.CHOICE
}
