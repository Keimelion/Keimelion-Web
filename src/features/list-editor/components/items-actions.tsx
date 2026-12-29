'use client'

import { PlusIcon, ShareIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { ShowGivenToggle } from '@/features/list-editor/components/show-given-toggle'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ItemsActionsProps {
  isGivenShown: boolean
  onGivenShownChange: (isGivenShown: boolean) => void
  onAddGift: (intent: AddGiftIntent) => void
  onShare: () => void
}

export function ItemsActions({
  isGivenShown,
  onGivenShownChange,
  onAddGift,
  onShare,
}: ItemsActionsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Card className="flex min-w-0 flex-wrap items-center gap-2 rounded-[28px] p-3 shadow-float min-[761px]:gap-5 min-[761px]:p-3.5 min-[761px]:pr-[22px]">
      <Button
        className="group h-13 flex-1 px-3.5 max-[380px]:gap-1.5 max-[380px]:px-2 max-[380px]:text-[15px] min-[761px]:h-14 min-[761px]:flex-none min-[761px]:pr-[26px] min-[761px]:pl-5 min-[761px]:text-[17px]"
        onClick={() => {
          onAddGift(DEFAULT_ADD_GIFT_INTENT)
        }}
      >
        <PlusIcon className="transition-transform duration-400 ease-spring group-hover:rotate-90" />
        {t('lists.editor.add_gift')}
      </Button>
      <Button variant="ghost" className="h-13 px-3.5 text-sm lg:hidden" onClick={onShare}>
        <ShareIcon />
        {t('share.open')}
      </Button>
      <ShowGivenToggle isGivenShown={isGivenShown} onGivenShownChange={onGivenShownChange} />
    </Card>
  )
}
