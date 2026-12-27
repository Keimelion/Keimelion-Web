import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function RollerSkate({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path
        className="fill-object-cream"
        d="M24 12c14 5 30 5 44 0v30c4 14 40 10 40 34v10H22c4-24 4-50 2-74z"
      />
      <path className="fill-object-raspberry" d="M24 12c14 5 30 5 44 0v13c-14 5-30 5-43 0z" />
      <path className="fill-object-blush" d="M108 74v12H22c1-4 1-8 2-12z" />
      <path className="fill-object-raspberry" d="M84 54c14 3 24 8 24 20H84z" />
      <path
        className="stroke-object-blue"
        d="M54 36h16M55 47h18M62 57h17"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path className="fill-object-ink" d="M18 84h94v8H18z" />
      <path className="fill-object-raspberry" d="M106 90h12l-2 11h-8z" />
      <circle className="fill-object-orange" cx="36" cy="103" r="13" />
      <circle className="fill-object-orange" cx="88" cy="103" r="13" />
      <circle className="fill-object-cream" cx="36" cy="103" r="5" />
      <circle className="fill-object-cream" cx="88" cy="103" r="5" />
    </ObjectFrame>
  )
}
