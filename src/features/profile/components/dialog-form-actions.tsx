'use client'

import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface DialogFormActionsProps {
  submitLabel: string
  submitVariant?: 'primary' | 'danger'
  isPending: boolean
  onCancel: () => void
}

export function DialogFormActions({
  submitLabel,
  submitVariant = 'primary',
  isPending,
  onCancel,
}: DialogFormActionsProps): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  if (!isDesktop) {
    return (
      <Button type="submit" variant={submitVariant} className="w-full" isLoading={isPending}>
        {submitLabel}
      </Button>
    )
  }
  return (
    <div className="mt-1.5 flex justify-end gap-2.5">
      <Button variant="ghost" size="sm" onClick={onCancel}>
        {t('profile.actions.cancel')}
      </Button>
      <Button type="submit" variant={submitVariant} size="sm" isLoading={isPending}>
        {submitLabel}
      </Button>
    </div>
  )
}
