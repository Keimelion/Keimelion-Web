import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function RollerSkate({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="fill-object-cream" d="M24 12h44v30c4 14 40 10 40 34v10H22c4-24 4-50 2-74z" />
      <path className="fill-object-raspberry" d="M24 12h44v13H25z" />
      <path className="fill-object-raspberry" d="M84 54c14 3 24 8 24 20H84z" />
      <path
        className="stroke-object-blue"
        d="M54 36h16M55 48h18"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect className="fill-object-ink" x="18" y="82" width="94" height="10" rx="3" />
      <circle className="fill-object-yellow" cx="36" cy="103" r="13" />
      <circle className="fill-object-yellow" cx="88" cy="103" r="13" />
      <circle className="fill-object-cream" cx="36" cy="103" r="5" />
      <circle className="fill-object-cream" cx="88" cy="103" r="5" />
    </ObjectFrame>
  )
}
