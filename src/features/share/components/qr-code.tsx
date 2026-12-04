'use client'

import { useMemo } from 'react'
import { BowGlyph } from '@/components/icons'
import { buildQrLayout } from '@/features/share/qr-layout'
import type { QrSquare } from '@/features/share/qr-layout'
import { cn } from '@/lib/utils'

const QUIET_ZONE_MODULES = 4
const MODULE_INSET = 0.06
const MODULE_RADIUS = 0.32
const FINDER_RING_WIDTH = 1
const FINDER_RING_RADIUS = 1.6
const FINDER_EYE_OFFSET = 2
const FINDER_EYE_SPAN = 3
const FINDER_EYE_RADIUS = 0.9
const BOW_INSET_MODULES = 0.4
const BOW_VIEW_BOX = '0 0 100 100'

interface QrCodeProps {
  value: string
  label: string
  className: string
  ref: React.Ref<SVGSVGElement> | null
}

export function QrCode({ value, label, className, ref }: QrCodeProps): React.JSX.Element {
  const layout = useMemo(() => buildQrLayout(value), [value])
  const fullSize = layout.size + QUIET_ZONE_MODULES * 2
  const bowSize = layout.bowArea.span - BOW_INSET_MODULES * 2
  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      viewBox={`${String(-QUIET_ZONE_MODULES)} ${String(-QUIET_ZONE_MODULES)} ${String(fullSize)} ${String(fullSize)}`}
      className={cn('text-ink', className)}
    >
      <rect
        x={-QUIET_ZONE_MODULES}
        y={-QUIET_ZONE_MODULES}
        width={fullSize}
        height={fullSize}
        className="fill-raised"
      />
      <g className="fill-current">
        {layout.darkModules.map(({ row, column }) => (
          <rect
            key={`${String(row)}-${String(column)}`}
            x={column + MODULE_INSET}
            y={row + MODULE_INSET}
            width={1 - MODULE_INSET * 2}
            height={1 - MODULE_INSET * 2}
            rx={MODULE_RADIUS}
          />
        ))}
      </g>
      {layout.finders.map((finder) => (
        <Finder key={`${String(finder.row)}-${String(finder.column)}`} finder={finder} />
      ))}
      <svg
        x={layout.bowArea.column + BOW_INSET_MODULES}
        y={layout.bowArea.row + BOW_INSET_MODULES}
        width={bowSize}
        height={bowSize}
        viewBox={BOW_VIEW_BOX}
        className="text-brand"
      >
        <BowGlyph />
      </svg>
    </svg>
  )
}

interface FinderProps {
  finder: QrSquare
}

function Finder({ finder }: FinderProps): React.JSX.Element {
  const ringOffset = FINDER_RING_WIDTH / 2
  return (
    <g>
      <rect
        x={finder.column + ringOffset}
        y={finder.row + ringOffset}
        width={finder.span - FINDER_RING_WIDTH}
        height={finder.span - FINDER_RING_WIDTH}
        rx={FINDER_RING_RADIUS}
        strokeWidth={FINDER_RING_WIDTH}
        className="fill-none stroke-current"
      />
      <rect
        x={finder.column + FINDER_EYE_OFFSET}
        y={finder.row + FINDER_EYE_OFFSET}
        width={FINDER_EYE_SPAN}
        height={FINDER_EYE_SPAN}
        rx={FINDER_EYE_RADIUS}
        className="fill-current"
      />
    </g>
  )
}
