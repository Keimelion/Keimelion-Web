'use client'

import { Button } from '@/components/ui/button'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ChangeButtonProps {
  labelId: 'profile.email.change' | 'profile.password.change'
  onClick: () => void
}

export function ChangeButton({ labelId, onClick }: ChangeButtonProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const label = translateRich(labelId, {
    hidden: (chunks) => <span className="sr-only">{chunks}</span>,
  })
  return (
    <Button
      variant="ghost"
      size="sm"
      className="shrink-0 max-lg:-mr-3.5 max-lg:text-brand max-lg:shadow-none"
      onClick={onClick}
    >
      <span>{label}</span>
    </Button>
  )
}
