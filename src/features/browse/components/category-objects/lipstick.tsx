import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Lipstick({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="fill-object-raspberry" d="M44 58V32c0-8 26-22 30-20 2 1 2 6 2 12v34z" />
      <path
        className="stroke-object-cream"
        d="M53 48V35"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".45"
      />
      <rect className="fill-object-yellow" x="40" y="56" width="40" height="18" />
      <rect className="fill-object-ink" x="34" y="72" width="52" height="44" rx="6" />
      <rect className="fill-object-yellow" x="34" y="84" width="52" height="7" />
    </ObjectFrame>
  )
}
