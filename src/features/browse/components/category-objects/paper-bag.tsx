import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function PaperBag({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path
        className="stroke-object-kraft-shade"
        d="M44 42c0-22 32-22 32 0"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path className="fill-object-kraft" d="M24 40h72l6 70a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" />
      <path className="fill-object-kraft-shade" d="M24 40h72l1 11H23z" />
      <rect className="fill-object-cream" x="42" y="66" width="36" height="28" rx="5" />
      <path
        className="stroke-object-ink"
        d="M50 76h20M50 84h12"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </ObjectFrame>
  )
}
