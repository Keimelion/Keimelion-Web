'use client'

import { useState } from 'react'

type ShareAction = () => void

interface ShareGateInput {
  isGated: boolean
  onAccept: () => void
}

export interface ShareGate {
  isAsking: boolean
  request: (action: ShareAction) => void
  accept: () => void
  dismiss: () => void
}

export function useShareGate({ isGated, onAccept }: ShareGateInput): ShareGate {
  const [pendingAction, setPendingAction] = useState<ShareAction | null>(null)
  return {
    isAsking: pendingAction !== null,
    request: (action) => {
      if (!isGated) {
        action()
        return
      }
      setPendingAction(() => action)
    },
    accept: () => {
      if (pendingAction === null) return
      onAccept()
      pendingAction()
      setPendingAction(null)
    },
    dismiss: () => {
      setPendingAction(null)
    },
  }
}
