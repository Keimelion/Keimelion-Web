import { BowIcon } from '@/components/icons'

interface GiftWrapProps {
  isWrapping: boolean
}

export function GiftWrap({ isWrapping }: GiftWrapProps): React.JSX.Element {
  return (
    <span aria-hidden="true" data-wrapping={isWrapping} className="gift-wrap">
      <span className="gift-wrap-left" />
      <span className="gift-wrap-right" />
      <span className="gift-wrap-ribbon-down" />
      <span className="gift-wrap-ribbon-across" />
      <span className="gift-wrap-bow">
        <BowIcon className="size-16 text-object-raspberry lg:size-[84px]" />
      </span>
    </span>
  )
}
