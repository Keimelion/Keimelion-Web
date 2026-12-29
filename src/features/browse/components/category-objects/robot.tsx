import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Robot({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="stroke-object-ink" d="M60 20V9" strokeWidth="4" />
      <circle className="fill-object-raspberry" cx="60" cy="8" r="6" />
      <rect className="fill-object-ink" x="20" y="34" width="80" height="20" rx="6" />
      <rect className="fill-object-blue" x="28" y="18" width="64" height="50" rx="14" />
      <rect className="fill-object-cream" x="37" y="28" width="46" height="30" rx="9" />
      <circle className="fill-object-ink" cx="50" cy="40" r="4.5" />
      <circle className="fill-object-ink" cx="70" cy="40" r="4.5" />
      <path
        className="stroke-object-ink"
        d="M53 49c4 4 10 4 14 0"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <rect className="fill-object-ink" x="52" y="66" width="16" height="10" />
      <rect className="fill-object-blue" x="31" y="73" width="58" height="36" rx="9" />
      <circle className="fill-object-raspberry" cx="46" cy="89" r="5" />
      <circle className="fill-object-yellow" cx="60" cy="89" r="5" />
      <circle className="fill-object-green" cx="74" cy="89" r="5" />
      <rect className="fill-object-ink" x="38" y="107" width="16" height="9" rx="3" />
      <rect className="fill-object-ink" x="66" y="107" width="16" height="9" rx="3" />
    </ObjectFrame>
  )
}
