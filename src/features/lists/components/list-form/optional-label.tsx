'use client'

import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

interface OptionalLabelProps {
  labelId: MessageId
}

export function OptionalLabel({ labelId }: OptionalLabelProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {t(labelId)}
      <span className="font-medium text-muted-foreground">
        {t('common.separator')}
        {t('lists.form.optional')}
      </span>
    </>
  )
}
