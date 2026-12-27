import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'
import { PotBody } from './pot-body'
import { PotLid } from './pot-lid'

export function CookingPot({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <g
        className="stroke-object-ink"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".45"
      >
        <path d="M46 34c-5-7 5-9 0-17" />
        <path d="M62 32c-5-7 5-9 0-17" />
        <path d="M78 34c-5-7 5-9 0-17" />
      </g>
      <PotBody />
      <PotLid />
    </ObjectFrame>
  )
}
