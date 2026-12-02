'use client'

import { EyeIcon } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'

export function GuestPreviewBanner(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="flex items-center gap-2.5 rounded-field bg-inverse px-3.5 py-2.5 text-[13px] leading-[18px] text-on-inverse">
      <EyeIcon className="size-[18px] shrink-0" />
      <span className="flex-1">
        <strong>{t('lists.editor.guest_banner_title')}</strong>{' '}
        {t('lists.editor.guest_banner_body')}
      </span>
    </p>
  )
}
