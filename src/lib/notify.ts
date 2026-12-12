import { toast } from 'sonner'
import { translate } from '@/lib/i18n/translate'

const DEFAULT_ERROR_MESSAGE_ID = 'query.error.default'

export interface NotifyInput {
  title: string
  description?: string
}

export function notifySuccess({ title, description }: NotifyInput): void {
  toast.success(title, { description })
}

export function notifyError(input: Error | NotifyInput): void {
  if (input instanceof Error) {
    toast.error(translate(DEFAULT_ERROR_MESSAGE_ID), { description: input.message })
    return
  }
  toast.error(input.title, { description: input.description })
}

export function notifyWarning({ title, description }: NotifyInput): void {
  toast.warning(title, { description })
}

export function notifyInfo({ title, description }: NotifyInput): void {
  toast.info(title, { description })
}
