import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function RetroTv({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path
        className="stroke-object-ink"
        d="M60 36L38 10M60 36L84 12"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle className="fill-object-raspberry" cx="37" cy="9" r="5" />
      <circle className="fill-object-raspberry" cx="85" cy="11" r="5" />
      <path
        className="stroke-object-ink"
        d="M28 104l-6 12M92 104l6 12"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect className="fill-object-orange" x="8" y="34" width="104" height="74" rx="16" />
      <rect className="fill-object-ink" x="17" y="44" width="64" height="54" rx="13" />
      <rect className="fill-object-ice" x="22" y="49" width="54" height="44" rx="9" />
      <path
        className="stroke-object-cream"
        d="M29 62c3-6 8-8 14-8"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle className="fill-object-cream" cx="96" cy="56" r="7" />
      <circle className="fill-object-yellow" cx="96" cy="74" r="7" />
      <path
        className="stroke-object-ink"
        d="M90 89h12M90 96h12"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </ObjectFrame>
  )
}
