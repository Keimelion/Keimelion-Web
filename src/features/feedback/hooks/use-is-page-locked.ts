'use client'

import { useSyncExternalStore } from 'react'

const SCROLL_LOCK_ATTRIBUTE = 'data-scroll-locked'

export function useIsPageLocked(): boolean {
  return useSyncExternalStore(subscribeToScrollLock, readIsPageLocked, readServerIsPageLocked)
}

function subscribeToScrollLock(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  observer.observe(document.body, { attributes: true, attributeFilter: [SCROLL_LOCK_ATTRIBUTE] })
  return () => {
    observer.disconnect()
  }
}

function readIsPageLocked(): boolean {
  return document.body.hasAttribute(SCROLL_LOCK_ATTRIBUTE)
}

function readServerIsPageLocked(): boolean {
  return false
}
