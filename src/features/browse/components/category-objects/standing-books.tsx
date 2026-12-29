import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function StandingBooks({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <rect className="fill-object-raspberry" x="12" y="28" width="24" height="88" rx="4" />
      <path className="stroke-object-cream" d="M12 42h24M12 51h24" strokeWidth="4" />
      <rect className="fill-object-blue" x="38" y="18" width="20" height="98" rx="4" />
      <path className="stroke-object-cream" d="M48 32v30" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(0 -7) rotate(-12 100 116)">
        <rect className="fill-object-green" x="67" y="36" width="42" height="80" rx="4" />
        <rect className="fill-object-cream" x="78" y="48" width="23" height="28" rx="3" />
        <path className="fill-object-lilac" d="M89.5 54l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
      </g>
    </ObjectFrame>
  )
}
