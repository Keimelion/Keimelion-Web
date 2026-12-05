'use client'

import { useIsMutating } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { clearPendingMoment, useMomentQueue } from '@/features/feedback/feedback-moments'
import {
  canPrompt,
  readPromptHistory,
  recordPrompt,
  writePromptHistory,
} from '@/features/feedback/feedback-prompts'
import { useIsPageLocked } from '@/features/feedback/hooks/use-is-page-locked'
import type { FeedbackMoment } from '@/lib/feedback'

export const MOMENT_PROMPT_DELAY_MS = 1200

interface MomentPrompt {
  moment: FeedbackMoment | null
  dismiss: () => void
}

export function useMomentPrompt(userId: string | null): MomentPrompt {
  const pendingMoment = useMomentQueue((state) => state.pendingMoment)
  const mutatingCount = useIsMutating()
  const isPageLocked = useIsPageLocked()
  const isBusy = mutatingCount > 0 || isPageLocked
  const [shownMoment, setShownMoment] = useState<FeedbackMoment | null>(null)

  useEffect(() => {
    if (pendingMoment === null || userId === null || isBusy || shownMoment !== null) return
    const timeoutId = window.setTimeout(() => {
      clearPendingMoment()
      if (claimPrompt(userId, pendingMoment)) setShownMoment(pendingMoment)
    }, MOMENT_PROMPT_DELAY_MS)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [pendingMoment, userId, isBusy, shownMoment])

  const dismiss = useCallback(() => {
    setShownMoment(null)
  }, [])
  return { moment: shownMoment, dismiss }
}

function claimPrompt(userId: string, moment: FeedbackMoment): boolean {
  const now = Date.now()
  const history = readPromptHistory(userId)
  if (!canPrompt(history, moment, now)) return false
  writePromptHistory(userId, recordPrompt(history, moment, now))
  return true
}
