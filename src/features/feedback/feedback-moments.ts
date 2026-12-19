import { create } from 'zustand'
import type { FeedbackMoment } from '@/lib/feedback'

interface MomentQueueState {
  pendingMoment: FeedbackMoment | null
}

export const useMomentQueue = create<MomentQueueState>(() => ({ pendingMoment: null }))

export function askAboutMoment(moment: FeedbackMoment): void {
  useMomentQueue.setState({ pendingMoment: moment })
}

export function clearPendingMoment(): void {
  useMomentQueue.setState({ pendingMoment: null })
}
