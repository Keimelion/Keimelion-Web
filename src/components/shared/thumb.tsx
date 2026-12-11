import Image from 'next/image'
import { LineIconWeights } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

export const ThumbSizes = {
  XS: 'xs',
  SM: 'sm',
  ROW: 'row',
  MD: 'md',
  GIFT_ROW: 'gift-row',
  LG: 'lg',
  CARD: 'card',
  PREVIEW: 'preview',
  PRODUCT: 'product',
  IDEA: 'idea',
  CATALOG: 'catalog',
  PRODUCT_DETAIL: 'product-detail',
} as const

export type ThumbSize = (typeof ThumbSizes)[keyof typeof ThumbSizes]

export const THUMB_CARD_BOX_CLASS_NAME =
  'size-[72px] rounded-[14px] lg:aspect-[10/7] lg:h-auto lg:w-full lg:rounded-[18px]'

export const THUMB_PREVIEW_BOX_CLASS_NAME =
  'size-24 rounded-[14px] lg:h-[200px] lg:w-[220px] lg:rounded-[18px]'

interface ThumbSizeStyle {
  box: string
  icon: string
  sizes: string
  iconProps?: Pick<LineIconProps, 'weight'>
}

const THUMB_SIZE_STYLES: Readonly<Record<ThumbSize, ThumbSizeStyle>> = {
  [ThumbSizes.XS]: {
    box: 'size-[34px] rounded-[10px]',
    icon: 'size-[19px]',
    sizes: '34px',
    iconProps: { weight: LineIconWeights.MEDIUM },
  },
  [ThumbSizes.SM]: { box: 'size-10 rounded-[10px]', icon: 'size-6', sizes: '40px' },
  [ThumbSizes.ROW]: { box: 'size-[52px] rounded-[12px]', icon: 'size-8', sizes: '52px' },
  [ThumbSizes.MD]: { box: 'size-16 rounded-[14px]', icon: 'size-[39px]', sizes: '64px' },
  [ThumbSizes.GIFT_ROW]: {
    box: 'size-16 rounded-[14px] lg:size-14',
    icon: 'size-[39px] lg:size-[34px]',
    sizes: '64px',
  },
  [ThumbSizes.LG]: { box: 'size-[90px] rounded-thumb', icon: 'size-[55px]', sizes: '90px' },
  [ThumbSizes.CARD]: {
    box: THUMB_CARD_BOX_CLASS_NAME,
    icon: 'size-11 lg:size-24',
    sizes: '(min-width: 1024px) 420px, 72px',
  },
  [ThumbSizes.PREVIEW]: {
    box: THUMB_PREVIEW_BOX_CLASS_NAME,
    icon: 'size-14 lg:size-28',
    sizes: '(min-width: 1024px) 220px, 96px',
  },
  [ThumbSizes.PRODUCT]: {
    box: 'h-[130px] w-full rounded-thumb',
    icon: 'size-16',
    sizes: '(min-width: 1024px) 320px, 50vw',
  },
  [ThumbSizes.IDEA]: {
    box: 'h-[130px] w-full rounded-thumb lg:h-[170px]',
    icon: 'size-16 lg:size-20',
    sizes: '(min-width: 1024px) 220px, 50vw',
  },
  [ThumbSizes.CATALOG]: {
    box: 'h-[104px] w-full rounded-xl lg:h-[170px] lg:rounded-thumb',
    icon: 'size-14 lg:size-20',
    sizes: '(min-width: 1024px) 320px, 50vw',
  },
  [ThumbSizes.PRODUCT_DETAIL]: {
    box: 'h-[170px] w-full rounded-[20px] lg:h-[300px] lg:w-[300px] lg:rounded-card',
    icon: 'size-24 lg:size-36',
    sizes: '(min-width: 1024px) 300px, 100vw',
  },
}

interface DrawingThumbProps {
  kind: 'drawing'
  size: ThumbSize
  paper: OccasionPaper
  icon: React.ComponentType<LineIconProps>
}

interface PhotoThumbProps {
  kind: 'photo'
  size: ThumbSize
  src: string
  alt: string
}

type ThumbProps = DrawingThumbProps | PhotoThumbProps

export function Thumb(props: ThumbProps): React.JSX.Element {
  const sizeStyle = THUMB_SIZE_STYLES[props.size]
  if (props.kind === 'photo') {
    return (
      <span
        className={cn(
          'relative block shrink-0 overflow-hidden bg-photo-surface brightness-(--photo-brightness)',
          sizeStyle.box,
        )}
      >
        <Image
          src={props.src}
          alt={props.alt}
          fill
          unoptimized
          sizes={sizeStyle.sizes}
          className="object-contain p-[8%]"
        />
      </span>
    )
  }
  const Icon = props.icon
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center text-ink',
        OCCASION_PAPER_CLASS_NAMES[props.paper].paper,
        sizeStyle.box,
      )}
    >
      <Icon className={sizeStyle.icon} {...sizeStyle.iconProps} />
    </span>
  )
}
