'use client'

import { useSyncExternalStore } from 'react'

export function useIsHydrated(): boolean {
  return useSyncExternalStore(subscribeToNothing, readClientSnapshot, readServerSnapshot)
}

function subscribeToNothing(): () => void {
  return () => undefined
}

function readClientSnapshot(): boolean {
  return true
}

function readServerSnapshot(): boolean {
  return false
}
