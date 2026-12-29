import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function HotAirBalloon({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path
        className="fill-object-raspberry"
        d="M60 4c26 0 40 18 40 38 0 18-18 32-28 44H48C38 74 20 60 20 42 20 22 34 4 60 4z"
      />
      <path
        className="fill-object-cream"
        d="M60 4c12 0 18 18 18 38 0 18-6 32-10 44H52c-4-12-10-26-10-44 0-20 6-38 18-38z"
      />
      <path
        className="fill-object-yellow"
        d="M60 4c4 0 6 18 6 38 0 18-2 32-3 44h-6c-1-12-3-26-3-44 0-20 2-38 6-38z"
      />
      <path className="stroke-object-ink" d="M50 86l2 12M70 86l-2 12" strokeWidth="3" />
      <path className="fill-object-wicker" d="M46 96h28l-3 16a5 5 0 0 1-5 4H54a5 5 0 0 1-5-4z" />
      <path className="stroke-object-ink" d="M45 96h30" strokeWidth="5" strokeLinecap="round" />
    </ObjectFrame>
  )
}
