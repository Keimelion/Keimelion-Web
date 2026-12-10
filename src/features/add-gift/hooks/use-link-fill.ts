'use client'

import { useRef, useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import {
  fillFromDraft,
  getShopHost,
  isUnreadableDraft,
  listFilledFields,
} from '@/features/add-gift/add-gift'
import type { FilledField, ItemDraft } from '@/features/add-gift/add-gift'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useItemDraft } from '@/features/add-gift/hooks/use-item-draft'

export const LinkFillStates = {
  IDLE: 'idle',
  READING: 'reading',
  FILLED: 'filled',
  FAILED: 'failed',
} as const

export type LinkFill =
  | { state: typeof LinkFillStates.IDLE }
  | { state: typeof LinkFillStates.READING }
  | { state: typeof LinkFillStates.FILLED; shopHost: string; filledFields: readonly FilledField[] }
  | { state: typeof LinkFillStates.FAILED }

interface LinkFillControls {
  linkFill: LinkFill
  readLink: (sourceUrl: string) => void
}

export function useLinkFill(
  form: UseFormReturn<GiftFormValues, unknown, GiftFormOutput>,
): LinkFillControls {
  const itemDraft = useItemDraft()
  const latestUrl = useRef<string | null>(null)
  const [linkFill, setLinkFill] = useState<LinkFill>({ state: LinkFillStates.IDLE })
  const fill = (sourceUrl: string, draft: ItemDraft): void => {
    if (isUnreadableDraft(draft, sourceUrl)) {
      setLinkFill({ state: LinkFillStates.FAILED })
      return
    }
    form.reset(fillFromDraft(form.getValues(), draft), { keepDefaultValues: true })
    setLinkFill({
      state: LinkFillStates.FILLED,
      shopHost: getShopHost(draft.sourceUrl ?? sourceUrl),
      filledFields: listFilledFields(draft),
    })
  }
  const readLink = (sourceUrl: string): void => {
    latestUrl.current = sourceUrl
    form.setValue('sourceUrl', sourceUrl, { shouldValidate: true })
    setLinkFill({ state: LinkFillStates.READING })
    itemDraft.mutate(sourceUrl, {
      onSuccess: (draft) => {
        if (latestUrl.current === sourceUrl) fill(sourceUrl, draft)
      },
      onError: () => {
        if (latestUrl.current === sourceUrl) setLinkFill({ state: LinkFillStates.FAILED })
      },
    })
  }
  return { linkFill, readLink }
}
