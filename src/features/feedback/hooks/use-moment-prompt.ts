'use client'

import { useIsMutating } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { clearPendingMoment, useMomentQueue } from '@/features/feedback/feedback-moments'
import {
  canPrompt,
  isWithinFirstWeek,
  readPromptHistory,
  recordPrompt,
  recordSkippedMoment,
  writePromptHistory,
} from '@/features/feedback/feedback-prompts'
import { useIsPageLocked } from '@/features/feedback/hooks/use-is-page-locked'
import type { FeedbackMoment } from '@/lib/feedback'

export const MOMENT_PROMPT_DELAY_MS = 1200

export interface PromptAccount {
  userId: string | null
  createdAt: Date | null
}

interface MomentPrompt {
  moment: FeedbackMoment | null
  dismiss: () => void
}

export function useMomentPrompt({ userId, createdAt }: PromptAccount): MomentPrompt {
  const pendingMoment = useMomentQueue((state) => state.pendingMoment)
  const mutatingCount = useIsMutating()
  const isPageLocked = useIsPageLocked()
  const isBusy = mutatingCount > 0 || isPageLocked
  const [shownMoment, setShownMoment] = useState<FeedbackMoment | null>(null)

  useEffect(() => {
    if (pendingMoment === null) return
    if (userId === null) {
      clearPendingMoment()
      return
    }
    if (createdAt === null || isBusy || shownMoment !== null) return
    const timeoutId = window.setTimeout(() => {
      clearPendingMoment()
      if (claimPrompt(userId, createdAt, pendingMoment)) setShownMoment(pendingMoment)
    }, MOMENT_PROMPT_DELAY_MS)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [pendingMoment, userId, createdAt, isBusy, shownMoment])

  const dismiss = useCallback(() => {
    setShownMoment(null)
  }, [])
  return { moment: shownMoment, dismiss }
}

function claimPrompt(userId: string, createdAt: Date, moment: FeedbackMoment): boolean {
  const now = Date.now()
  if (!isWithinFirstWeek(createdAt, now)) return false
  const history = readPromptHistory(userId)
  if (history.askedMoments.includes(moment)) return false
  if (!canPrompt(history, moment, now)) {
    writePromptHistory(userId, recordSkippedMoment(history, moment))
    return false
  }
  writePromptHistory(userId, recordPrompt(history, moment, now))
  return true
}
