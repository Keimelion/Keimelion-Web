import { cn } from '@/lib/utils'

const SHELF_SIZE = 120
const GIFT_PALETTE_CLASS_NAME = cn(
  '[--object-blue:var(--tint-sky)] [--object-cream:var(--gift-ribbon)] [--object-ink:var(--footer)]',
  '[--object-lilac:var(--tint-lilac)] [--object-raspberry:var(--brand)] [--object-yellow:var(--tint-mustard)]',
  '[--object-wine:var(--brand-deep)]',
)

interface ShelfFrameProps {
  size: number
  bottom: number
  children: React.ReactNode
}

export function ShelfFrame({ size, bottom, children }: ShelfFrameProps): React.JSX.Element {
  return (
    <svg
      x={-size / 2}
      y={bottom - size}
      width={size}
      height={size}
      viewBox={`0 0 ${String(SHELF_SIZE)} ${String(SHELF_SIZE)}`}
      className={cn('overflow-visible', GIFT_PALETTE_CLASS_NAME)}
    >
      {children}
    </svg>
  )
}
