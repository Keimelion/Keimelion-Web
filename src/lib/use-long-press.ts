'use client'

import { useEffect, useRef } from 'react'

const LONG_PRESS_MS = 550

interface LongPressHandlers {
  onPointerDown: () => void
  onPointerUp: () => void
  onPointerLeave: () => void
  onPointerCancel: () => void
  onContextMenu: (event: React.MouseEvent) => void
}

export function useLongPress(onLongPress: (() => void) | null): LongPressHandlers {
  const timeoutRef = useRef<number | null>(null)
  const hasFiredRef = useRef(false)
  const cancel = (): void => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = null
  }
  useEffect(() => cancel, [])
  return {
    onPointerDown: () => {
      if (onLongPress === null) return
      hasFiredRef.current = false
      cancel()
      timeoutRef.current = window.setTimeout(() => {
        hasFiredRef.current = true
        onLongPress()
      }, LONG_PRESS_MS)
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (event) => {
      if (hasFiredRef.current) event.preventDefault()
    },
  }
}
