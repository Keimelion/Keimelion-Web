import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function CookingPot({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <g
        className="object-steam stroke-object-ink"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".45"
      >
        <path d="M46 34c-5-7 5-9 0-17" />
        <path d="M62 32c-5-7 5-9 0-17" />
        <path d="M78 34c-5-7 5-9 0-17" />
      </g>
      <rect className="fill-object-wine" x="8" y="66" width="104" height="13" rx="6" />
      <path
        className="fill-object-raspberry"
        d="M18 60h84v38a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18z"
      />
      <path
        className="stroke-object-cream"
        d="M28 66v30"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".35"
      />
      <rect className="fill-object-cherry" x="13" y="50" width="94" height="13" rx="6" />
      <rect className="fill-object-ink" x="51" y="40" width="18" height="11" rx="5" />
    </ObjectFrame>
  )
}
