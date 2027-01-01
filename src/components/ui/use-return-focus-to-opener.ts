'use client'

import { useRef } from 'react'

interface ReturnFocusHandlers {
  onOpenAutoFocus: () => void
  onCloseAutoFocus: (event: Event) => void
}

export function useReturnFocusToOpener(): ReturnFocusHandlers {
  const openerRef = useRef<HTMLElement | null>(null)
  return {
    onOpenAutoFocus: () => {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
    },
    onCloseAutoFocus: (event) => {
      const opener = openerRef.current
      openerRef.current = null
      if (event.defaultPrevented || !opener?.isConnected) return
      event.preventDefault()
      opener.focus({ preventScroll: true })
    },
  }
}
