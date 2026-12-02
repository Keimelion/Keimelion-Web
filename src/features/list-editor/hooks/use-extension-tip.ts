'use client'

import { useEffect, useState } from 'react'
import {
  hasSeenExtensionTip,
  rememberExtensionTipSeen,
} from '@/features/list-editor/extension-tip-memory'
import { isExtensionTileDismissed } from '@/lib/extension-tile-dismissal'

export const EXTENSION_TIP_VISIBLE_MS = 9000

interface ExtensionTip {
  isOpen: boolean
  close: () => void
}

export function useExtensionTip(isTriggered: boolean): ExtensionTip {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isTriggered || hasSeenExtensionTip() || isExtensionTileDismissed()) return
    rememberExtensionTipSeen()
    setIsOpen(true)
  }, [isTriggered])

  useEffect(() => {
    if (!isOpen) return undefined
    const timeoutId = window.setTimeout(() => {
      setIsOpen(false)
    }, EXTENSION_TIP_VISIBLE_MS)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [isOpen])

  return {
    isOpen,
    close: () => {
      setIsOpen(false)
    },
  }
}
