import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function DressForm({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <rect className="fill-object-ink" x="57" y="88" width="6" height="24" />
      <rect className="fill-object-ink" x="40" y="108" width="40" height="8" rx="4" />
      <circle className="fill-object-ink" cx="60" cy="8" r="5" />
      <path className="fill-object-kraft" d="M53 12h14v14c0 8-14 8-14 0z" />
      <path
        className="fill-object-raspberry"
        d="M41 20c4 0 7-1 9-3 2 12 18 12 20 0 2 2 5 3 9 3 1 14-3 20-5 30l20 42c-20 9-48 9-68 0l20-42c-2-10-6-16-5-30z"
      />
      <path className="fill-object-yellow" d="M46 47h28v8H46z" />
      <g className="fill-object-cream">
        <circle cx="50" cy="70" r="3.5" />
        <circle cx="69" cy="68" r="3.5" />
        <circle cx="60" cy="82" r="3.5" />
        <circle cx="41" cy="86" r="3.5" />
        <circle cx="79" cy="85" r="3.5" />
      </g>
    </ObjectFrame>
  )
}
