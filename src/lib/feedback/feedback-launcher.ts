import { create } from 'zustand'
import type { FeedbackRequest } from './feedback-request'

export interface OpenedFeedback {
  id: number
  request: FeedbackRequest
}

interface FeedbackLauncherState {
  isOpen: boolean
  latest: OpenedFeedback | null
}

export const useFeedbackLauncher = create<FeedbackLauncherState>(() => ({
  isOpen: false,
  latest: null,
}))

let openedCount = 0

export function openFeedback(request: FeedbackRequest): void {
  openedCount += 1
  useFeedbackLauncher.setState({ isOpen: true, latest: { id: openedCount, request } })
}

export function closeFeedback(): void {
  useFeedbackLauncher.setState({ isOpen: false })
}
