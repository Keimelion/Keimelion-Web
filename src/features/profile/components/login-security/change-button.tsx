'use client'

import { Button } from '@/components/ui/button'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { CHANGE_BUTTON_CLASS_NAME } from './change-button-styles'

interface ChangeButtonProps {
  labelId: 'profile.email.change'
  onClick: () => void
}

export function ChangeButton({ labelId, onClick }: ChangeButtonProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const label = translateRich(labelId, {
    hidden: (chunks) => <span className="sr-only">{chunks}</span>,
  })
  return (
    <Button variant="ghost" size="sm" className={CHANGE_BUTTON_CLASS_NAME} onClick={onClick}>
      <span>{label}</span>
    </Button>
  )
}
