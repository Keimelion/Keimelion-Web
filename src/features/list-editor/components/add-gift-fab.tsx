'use client'

import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AddGiftFabProps {
  onAddGift: () => void
}

export function AddGiftFab({ onAddGift }: AddGiftFabProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      className="fab-slot z-30 h-14 pr-[22px] pl-[18px] shadow-[inset_0_-3px_0_var(--brand-deep),var(--shadow-float)] lg:hidden"
      onClick={onAddGift}
    >
      <PlusIcon />
      {t('lists.editor.add_gift')}
    </Button>
  )
}
