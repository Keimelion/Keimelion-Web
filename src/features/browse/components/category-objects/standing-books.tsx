import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function StandingBooks({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <rect className="fill-object-raspberry" x="12" y="30" width="24" height="86" rx="4" />
      <rect className="fill-object-yellow" x="12" y="42" width="24" height="6" />
      <rect className="fill-object-yellow" x="12" y="98" width="24" height="6" />
      <rect className="fill-object-blue" x="38" y="18" width="20" height="98" rx="4" />
      <path className="stroke-object-cream" d="M48 32v36" strokeWidth="5" strokeLinecap="round" />
      <rect className="fill-object-cream" x="60" y="38" width="17" height="78" rx="4" />
      <rect className="fill-object-green" x="60" y="50" width="17" height="20" />
      <g transform="rotate(-14 98 116)">
        <rect className="fill-object-gold" x="84" y="26" width="21" height="90" rx="4" />
        <circle className="fill-object-ink" cx="94.5" cy="44" r="5" />
        <path className="stroke-object-ink" d="M94.5 58v36" strokeWidth="4" strokeLinecap="round" />
      </g>
    </ObjectFrame>
  )
}
