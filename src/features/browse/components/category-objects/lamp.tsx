import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function Lamp({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <rect className="fill-object-ink" x="57" y="62" width="6" height="48" />
      <rect className="fill-object-ink" x="38" y="108" width="44" height="8" rx="4" />
      <path className="object-glow fill-object-glow" d="M34 64h52l14 40H20z" opacity="0" />
      <path className="fill-object-cream" d="M42 16h36l18 48H24z" />
      <path className="fill-object-orange" d="M27.8 54h64.4l3.8 10H24z" />
      <path className="fill-object-orange" d="M42 16h36l2.3 6H39.7z" />
    </ObjectFrame>
  )
}
