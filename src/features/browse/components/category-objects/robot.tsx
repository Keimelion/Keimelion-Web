import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Robot({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="stroke-object-ink" d="M60 20V9" strokeWidth="4" />
      <circle className="object-blip fill-object-raspberry" cx="60" cy="8" r="6" />
      <rect className="fill-object-ink" x="22" y="34" width="9" height="20" rx="4" />
      <rect className="fill-object-ink" x="89" y="34" width="9" height="20" rx="4" />
      <rect className="fill-object-blue" x="29" y="20" width="62" height="48" rx="14" />
      <rect className="fill-object-cream" x="38" y="29" width="44" height="28" rx="8" />
      <g className="object-eyes fill-object-ink">
        <circle cx="49" cy="41" r="4.5" />
        <circle cx="71" cy="41" r="4.5" />
      </g>
      <path
        className="stroke-object-ink"
        d="M53 49c4 4 10 4 14 0"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <rect className="fill-object-sky" x="34" y="72" width="52" height="36" rx="9" />
      <circle className="fill-object-raspberry" cx="48" cy="86" r="5" />
      <circle className="fill-object-yellow" cx="62" cy="86" r="5" />
      <rect className="fill-object-ink" x="38" y="106" width="16" height="10" rx="3" />
      <rect className="fill-object-ink" x="66" y="106" width="16" height="10" rx="3" />
    </ObjectFrame>
  )
}
