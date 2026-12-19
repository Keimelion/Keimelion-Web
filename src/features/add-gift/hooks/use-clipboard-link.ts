'use client'

import { useState, useSyncExternalStore } from 'react'
import { parsePastedProductUrl } from '@/features/add-gift/add-gift.input-schemas'

export const ClipboardLinkStates = {
  IDLE: 'idle',
  READING: 'reading',
  FOUND: 'found',
  NOT_FOUND: 'not-found',
} as const

export type ClipboardLinkState =
  | { type: typeof ClipboardLinkStates.IDLE }
  | { type: typeof ClipboardLinkStates.READING }
  | { type: typeof ClipboardLinkStates.FOUND; url: string }
  | { type: typeof ClipboardLinkStates.NOT_FOUND }

interface ClipboardLink {
  isSupported: boolean
  state: ClipboardLinkState
  check: () => Promise<string | null>
}

export function useClipboardLink(): ClipboardLink {
  const isSupported = useSyncExternalStore(subscribeToNothing, canReadClipboard, readServerSupport)
  const [state, setState] = useState<ClipboardLinkState>({ type: ClipboardLinkStates.IDLE })
  const check = async (): Promise<string | null> => {
    setState({ type: ClipboardLinkStates.READING })
    const url = await readClipboardProductUrl()
    setState(
      url === null
        ? { type: ClipboardLinkStates.NOT_FOUND }
        : { type: ClipboardLinkStates.FOUND, url },
    )
    return url
  }
  return { isSupported, state, check }
}

async function readClipboardProductUrl(): Promise<string | null> {
  try {
    return parsePastedProductUrl(await navigator.clipboard.readText())
  } catch {
    return null
  }
}

function subscribeToNothing(): () => void {
  return () => undefined
}

function canReadClipboard(): boolean {
  const { clipboard } = navigator as Partial<Navigator>
  return typeof clipboard?.readText === 'function'
}

function readServerSupport(): boolean {
  return false
}
