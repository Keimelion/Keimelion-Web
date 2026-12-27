import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Lamp({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <rect className="fill-object-ink" x="57" y="62" width="6" height="48" />
      <rect className="fill-object-ink" x="38" y="108" width="44" height="8" rx="4" />
      <path className="fill-object-yellow" d="M42 12h36l18 52H24z" />
      <path className="fill-object-cream" d="M42 12h11l-10 52H24z" opacity=".5" />
      <path className="stroke-object-ink" d="M80 64v14" strokeWidth="2.5" />
      <circle className="fill-object-raspberry" cx="80" cy="81" r="4.5" />
    </ObjectFrame>
  )
}
