'use client'

import { useEffect, useState } from 'react'
import {
  hasSeenExtensionTip,
  rememberExtensionTipSeen,
} from '@/features/list-editor/extension-tip-memory'
import { ExtensionPresences, useExtensionPresence } from '@/lib/extension-presence'
import { isExtensionTileDismissed } from '@/lib/extension-tile-dismissal'

export const EXTENSION_TIP_VISIBLE_MS = 9000

interface ExtensionTip {
  isOpen: boolean
  close: () => void
}

export function useExtensionTip(isTriggered: boolean): ExtensionTip {
  const [isOpen, setIsOpen] = useState(false)
  const isExtensionAbsent = useExtensionPresence() === ExtensionPresences.ABSENT

  useEffect(() => {
    if (!isTriggered || !isExtensionAbsent) return
    if (hasSeenExtensionTip() || isExtensionTileDismissed()) return
    rememberExtensionTipSeen()
    setIsOpen(true)
  }, [isTriggered, isExtensionAbsent])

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
    isOpen: isOpen && isExtensionAbsent,
    close: () => {
      setIsOpen(false)
    },
  }
}
