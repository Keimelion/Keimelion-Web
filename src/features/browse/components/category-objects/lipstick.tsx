import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Lipstick({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="fill-object-lipstick" d="M44 58V32c0-8 26-22 30-20 2 1 2 6 2 12v34z" />
      <path
        className="stroke-object-lipstick-shine"
        d="M44 34c8 0 24-10 31-20"
        strokeWidth="5"
        fill="none"
      />
      <rect className="fill-object-gold" x="40" y="56" width="40" height="18" />
      <rect className="fill-object-ink" x="34" y="72" width="52" height="44" rx="6" />
      <rect className="fill-object-gold" x="34" y="82" width="52" height="7" />
    </ObjectFrame>
  )
}
