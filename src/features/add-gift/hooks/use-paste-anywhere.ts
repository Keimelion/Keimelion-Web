'use client'

import { useEffect, useEffectEvent } from 'react'
import { parsePastedProductUrl } from '@/features/add-gift/add-gift.input-schemas'

const PLAIN_TEXT_TYPE = 'text/plain'

export function usePasteAnywhere(isEnabled: boolean, onProductUrl: (url: string) => void): void {
  const handleProductUrl = useEffectEvent(onProductUrl)
  useEffect(() => {
    if (!isEnabled) return undefined
    const handlePaste = (event: ClipboardEvent): void => {
      if (isEditableTarget(event.target)) return
      const url = parsePastedProductUrl(event.clipboardData?.getData(PLAIN_TEXT_TYPE) ?? '')
      if (url === null) return
      event.preventDefault()
      handleProductUrl(url)
    }
    document.addEventListener('paste', handlePaste)
    return () => {
      document.removeEventListener('paste', handlePaste)
    }
  }, [isEnabled])
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
}
