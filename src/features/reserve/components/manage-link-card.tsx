'use client'

import { useId } from 'react'
import { CopyField } from '@/components/shared/copy-field'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ManageLinkCardProps {
  manageUrl: string
}

export function ManageLinkCard({ manageUrl }: ManageLinkCardProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-1 rounded-field bg-sunken p-3.5"
    >
      <h3 id={titleId} className="font-sans text-sm font-bold tracking-normal">
        {t('reserve.done.manage_title')}
      </h3>
      <p className="mb-2 text-[13px] leading-[18px] text-muted-foreground">
        {t('reserve.done.manage_description')}
      </p>
      <CopyField
        value={manageUrl}
        displayValue={null}
        label={t('reserve.done.manage_label')}
        onCopyRequest={null}
      />
    </section>
  )
}
