'use client'

import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AddGiftFabProps {
  onAddGift: (intent: AddGiftIntent) => void
}

export function AddGiftFab({ onAddGift }: AddGiftFabProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      className="fab-slot z-30 h-14 pr-[22px] pl-[18px] shadow-[inset_0_-3px_0_var(--brand-deep),var(--shadow-float)] lg:hidden"
      onClick={() => {
        onAddGift(DEFAULT_ADD_GIFT_INTENT)
      }}
    >
      <PlusIcon />
      {t('lists.editor.add_gift')}
    </Button>
  )
}
