import type { CSSProperties } from 'react'
import { toast } from 'sonner'
import { translate } from '@/lib/i18n/translate'

export const DEFAULT_UNDO_DELAY_MS = 5000
const PAGE_HIDE_EVENT = 'pagehide'

type ToastLifetimeStyle = CSSProperties & Record<'--toast-lifetime', string>

interface NotifyWithUndoInput {
  message: string
  undoLabel?: string
  delayMs?: number
  onCommit: () => void
  onUndo: () => void
}

export function notifyWithUndo({
  message,
  undoLabel = translate('common.undo.action'),
  delayMs = DEFAULT_UNDO_DELAY_MS,
  onCommit,
  onUndo,
}: NotifyWithUndoInput): void {
  const settlement = { isSettled: false }
  const settle = (outcome: () => void): void => {
    if (settlement.isSettled) return
    settlement.isSettled = true
    window.removeEventListener(PAGE_HIDE_EVENT, commitOnPageHide)
    outcome()
  }
  const commitOnPageHide = (): void => {
    settle(onCommit)
    toast.dismiss(toastId)
  }
  const lifetimeStyle: ToastLifetimeStyle = { '--toast-lifetime': `${String(delayMs)}ms` }
  const toastId = toast(message, {
    duration: delayMs,
    style: lifetimeStyle,
    action: {
      label: undoLabel,
      onClick: () => {
        settle(onUndo)
      },
    },
    onDismiss: () => {
      settle(onCommit)
    },
    onAutoClose: () => {
      settle(onCommit)
    },
  })
  window.addEventListener(PAGE_HIDE_EVENT, commitOnPageHide)
}
