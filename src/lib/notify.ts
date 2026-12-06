import type { CSSProperties } from 'react'
import { toast } from 'sonner'
import { translate } from '@/lib/i18n/translate'

const DEFAULT_ERROR_MESSAGE_ID = 'query.error.default'

interface NotifyAction {
  label: string
  onClick: () => void
}

export interface NotifyInput {
  title: string
  description?: string
  action?: NotifyAction
}

export function notifySuccess({ title, description, action }: NotifyInput): void {
  toast.success(title, { description, action })
}

const HIGHLIGHT_TOAST_CLASS_NAME = 'toast-highlight'
const HIGHLIGHT_TOAST_LIFETIME_MS = 6000

type ToastLifetimeStyle = CSSProperties & Record<'--toast-lifetime', string>

export function notifyHighlight({ title, description }: Omit<NotifyInput, 'action'>): void {
  const lifetimeStyle: ToastLifetimeStyle = {
    '--toast-lifetime': `${String(HIGHLIGHT_TOAST_LIFETIME_MS)}ms`,
  }
  toast.success(title, {
    description,
    className: HIGHLIGHT_TOAST_CLASS_NAME,
    duration: HIGHLIGHT_TOAST_LIFETIME_MS,
    style: lifetimeStyle,
  })
}

export function notifyError(input: Error | NotifyInput): void {
  if (input instanceof Error) {
    toast.error(translate(DEFAULT_ERROR_MESSAGE_ID), { description: input.message })
    return
  }
  toast.error(input.title, { description: input.description, action: input.action })
}

export function notifyWarning({ title, description, action }: NotifyInput): void {
  toast.warning(title, { description, action })
}

export function notifyInfo({ title, description, action }: NotifyInput): void {
  toast.info(title, { description, action })
}
