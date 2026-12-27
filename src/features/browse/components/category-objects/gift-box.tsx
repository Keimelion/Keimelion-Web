import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function GiftBox({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <path className="fill-object-pink" d="M14 60h92v48a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" />
      <g className="fill-object-cream">
        <circle cx="28" cy="78" r="3.5" />
        <circle cx="42" cy="92" r="3.5" />
        <circle cx="28" cy="104" r="3.5" />
        <circle cx="92" cy="78" r="3.5" />
        <circle cx="78" cy="92" r="3.5" />
        <circle cx="92" cy="104" r="3.5" />
      </g>
      <path className="fill-object-cream" d="M51 60h18v56H51z" />
      <g className="object-lid">
        <rect className="fill-object-raspberry" x="8" y="42" width="104" height="22" rx="6" />
        <path className="fill-object-cream" d="M51 42h18v22H51z" />
        <path
          className="fill-object-raspberry"
          d="M60 40C50 16 24 10 22 26c-1 13 22 17 38 14zM60 40c10-24 36-30 38-14 1 13-22 17-38 14z"
        />
        <path
          className="fill-object-wine"
          d="M52 34c-6-9-18-14-20-7-1 6 10 9 20 7zM68 34c6-9 18-14 20-7 1 6-10 9-20 7z"
        />
        <circle className="fill-object-wine" cx="60" cy="38" r="8" />
      </g>
    </ObjectFrame>
  )
}
