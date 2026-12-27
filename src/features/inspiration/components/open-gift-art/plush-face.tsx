import { PlayOnce } from './play-once'

const BLINK = {
  scaleY: [1, 0.1, 0.1, 1, 0.1, 1],
  transition: { duration: 0.8, delay: 0.1 },
}

interface PlushFaceProps {
  flashes: number
}

export function PlushFace({ flashes }: PlushFaceProps): React.JSX.Element {
  return (
    <>
      <g className="fill-footer">
        <PlayOnce taps={flashes} animation={BLINK} originY={0.5}>
          <circle cx="-12" cy="-67" r="3.5" />
          <circle cx="12" cy="-67" r="3.5" />
        </PlayOnce>
        <ellipse cy="-56" rx="5" ry="3.5" />
      </g>
      <path
        d="M0-53v5m-6 1c3 4 9 4 12 0"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-footer"
      />
    </>
  )
}
