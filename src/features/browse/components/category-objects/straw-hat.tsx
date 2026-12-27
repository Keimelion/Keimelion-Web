import type { ShapeProps } from '@/components/icons/shape-props'
import { ObjectFrame } from './object-frame'

export function StrawHat({ className }: ShapeProps): React.JSX.Element {
  return (
    <ObjectFrame className={className}>
      <g transform="translate(0 -11)">
        <path
          className="fill-object-straw"
          d="M-14 97C2 77 118 77 134 97c8 14-16 17-34 26-20 12-60 12-80 0C2 114-22 111-14 97z"
        />
        <path
          className="fill-object-straw-shade"
          d="M20 123c20 12 60 12 80 0 16-8 36-11 35-21 4 16-18 19-33 28-22 13-62 13-84 0C3 121-19 118-15 102c-1 10 19 13 35 21z"
        />
        <path
          className="fill-object-straw"
          d="M28 96C26 58 40 42 60 42s34 16 32 54c-16 9-48 9-64 0z"
        />
        <path
          className="stroke-object-straw-line"
          d="M34 66c14 7 38 7 52 0"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          className="stroke-object-straw-line"
          d="M38 54c12 6 32 6 44 0"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          className="stroke-object-straw-line"
          d="M2 100c14 14 34 20 58 20s44-6 58-20"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          className="stroke-object-straw-line"
          d="M12 94c4 5 9 8 14 10M108 94c-4 5-9 8-14 10"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          className="fill-object-cream"
          d="M28 96c0-7 0-13 1-19 17 8 45 8 62 0 1 6 1 12 1 19-16 9-48 9-64 0z"
        />
        <path
          className="stroke-object-blue"
          d="M28 91c16 9 48 9 64 0M29 82c17 8 45 8 62 0"
          strokeWidth="4"
          fill="none"
        />
        <path className="fill-object-blue" d="M30 92c-8 4-12 14-9 24l8-4 5 8c4-9 4-19 0-26z" />
        <g transform="translate(84 88)">
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(0)"
          />
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(60)"
          />
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(120)"
          />
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(180)"
          />
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(240)"
          />
          <ellipse
            className="fill-object-orange"
            cx="0"
            cy="-9"
            rx="5.5"
            ry="8"
            transform="rotate(300)"
          />
          <circle className="fill-object-cream" r="5.5" />
        </g>
      </g>
    </ObjectFrame>
  )
}
