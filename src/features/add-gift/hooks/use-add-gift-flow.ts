'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import {
  AddGiftSteps,
  AddGiftTabs,
  isUnreadableDraft,
  resolveInitialStep,
} from '@/features/add-gift/add-gift'
import type {
  AddGiftIntent,
  AddGiftStep,
  AddGiftTab,
  AlreadyInListMatch,
  ItemDraft,
} from '@/features/add-gift/add-gift'
import { useItemDraft } from '@/features/add-gift/hooks/use-item-draft'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

export interface AddGiftFlow {
  step: AddGiftStep
  readLink: (sourceUrl: string) => void
  fillByHand: (sourceUrl: string | null) => void
  switchTab: (tab: AddGiftTab) => void
  showAlreadyInList: (match: AlreadyInListMatch) => void
}

export function useAddGiftFlow(listId: string, intent: AddGiftIntent): AddGiftFlow {
  const isDesktop = useIsDesktopViewport()
  const [step, setStep] = useState<AddGiftStep>(() => resolveInitialStep(intent, isDesktop))
  useLinkReading({ listId, step, setStep })
  return {
    step,
    readLink: (sourceUrl) => {
      setStep({ type: AddGiftSteps.READING, sourceUrl })
    },
    fillByHand: (sourceUrl) => {
      setStep(byHandStep(sourceUrl, false))
    },
    switchTab: (tab) => {
      setStep(tab === AddGiftTabs.BY_HAND ? byHandStep(null, false) : { type: AddGiftSteps.LINK })
    },
    showAlreadyInList: (match) => {
      setStep({ type: AddGiftSteps.ALREADY_IN_LIST, ...match })
    },
  }
}

interface LinkReadingInput {
  listId: string
  step: AddGiftStep
  setStep: React.Dispatch<React.SetStateAction<AddGiftStep>>
}

function useLinkReading({ listId, step, setStep }: LinkReadingInput): void {
  const itemDraft = useItemDraft(listId)
  const readingUrl = step.type === AddGiftSteps.READING ? step.sourceUrl : null
  const settleReading = (sourceUrl: string, nextStep: AddGiftStep): void => {
    setStep((current) =>
      current.type === AddGiftSteps.READING && current.sourceUrl === sourceUrl ? nextStep : current,
    )
  }
  const startReading = useEffectEvent((sourceUrl: string): void => {
    itemDraft.mutate(sourceUrl, {
      onSuccess: (draft) => {
        settleReading(sourceUrl, resolveReadStep(draft, sourceUrl))
      },
      onError: () => {
        settleReading(sourceUrl, byHandStep(sourceUrl, true))
      },
    })
  })
  useEffect(() => {
    if (readingUrl !== null) startReading(readingUrl)
  }, [readingUrl])
}

function resolveReadStep(draft: ItemDraft, sourceUrl: string): AddGiftStep {
  if (isUnreadableDraft(draft, sourceUrl)) return byHandStep(draft.sourceUrl ?? sourceUrl, true)
  return { type: AddGiftSteps.PREVIEW, draft }
}

function byHandStep(sourceUrl: string | null, hasReadFailed: boolean): AddGiftStep {
  return { type: AddGiftSteps.BY_HAND, sourceUrl, hasReadFailed }
}
