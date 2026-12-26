import { BowGlyph } from '@/components/icons'
import { MainObjects, SmallObjects, TallObjects } from './pick-gift-contents'
import type { MainObject, SmallObject, TallObject } from './pick-gift-contents'

// Every object is drawn around the middle of the box opening: y = 0 is the rim, what is below is hidden.
export const GIFT_OBJECTS: Readonly<
  Record<TallObject | MainObject | SmallObject, () => React.JSX.Element>
> = {
  [TallObjects.LAMP]: Lamp,
  [TallObjects.BALLOONS]: Balloons,
  [TallObjects.UKULELE]: Ukulele,
  [TallObjects.PINWHEEL]: Pinwheel,
  [MainObjects.TEDDY_BEAR]: TeddyBear,
  [MainObjects.RABBIT]: Rabbit,
  [MainObjects.ROBOT]: Robot,
  [MainObjects.CAKE]: Cake,
  [SmallObjects.PLANT]: Plant,
  [SmallObjects.BOOKS]: Books,
  [SmallObjects.BALL]: Ball,
  [SmallObjects.LETTER]: Letter,
  [SmallObjects.CAMERA]: Camera,
}

const PINWHEEL_BLADES = [
  { degrees: 0, className: 'fill-brand' },
  { degrees: 90, className: 'fill-tint-mustard' },
  { degrees: 180, className: 'fill-tint-sky' },
  { degrees: 270, className: 'fill-tint-mint' },
] as const
const CANDLE_POSITIONS = [-20, 0, 20] as const

function Lamp(): React.JSX.Element {
  return (
    <g>
      <rect x="-3" y="-100" width="6" height="140" rx="3" className="fill-footer" />
      <path d="M-22-148h44l16 52h-76z" className="fill-tint-sky" />
      <path d="M-22-148h12l-8 52h-20z" className="fill-gift-ribbon/35" />
      <path d="M20-96v16" strokeWidth="2.5" strokeLinecap="round" className="stroke-footer" />
      <circle cx="20" cy="-77" r="3.5" className="fill-brand" />
    </g>
  )
}

function Balloons(): React.JSX.Element {
  return (
    <g>
      <Balloon x={24} y={-122} radius={22} className="fill-tint-mustard" />
      <Balloon x={-16} y={-142} radius={27} className="fill-brand" />
    </g>
  )
}

const BALLOON_STRETCH = 1.2
const BALLOON_KNOT_HEIGHT = 7

interface BalloonProps {
  x: number
  y: number
  radius: number
  className: string
}

function Balloon({ x, y, radius, className }: BalloonProps): React.JSX.Element {
  const bottom = y + radius * BALLOON_STRETCH
  const stringTop = bottom + BALLOON_KNOT_HEIGHT - 1
  return (
    <g>
      <path
        d={`M${String(x)} ${String(stringTop)}C${String(x)} ${String(stringTop + 45)} 0 -40 0 20`}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-footer"
      />
      <g transform={`translate(${String(x)} ${String(bottom)})`} className={className}>
        <path d="M0-2l5.5 9h-11z" />
      </g>
      <ellipse cx={x} cy={y} rx={radius} ry={radius * BALLOON_STRETCH} className={className} />
      <ellipse
        cx={x - radius * 0.35}
        cy={y - radius * 0.45}
        rx={radius * 0.2}
        ry={radius * 0.34}
        className="fill-gift-ribbon/45"
      />
    </g>
  )
}

function Ukulele(): React.JSX.Element {
  return (
    <g>
      <rect x="-11" y="-164" width="22" height="28" rx="6" className="fill-parcel-edge" />
      <path
        d="M-15-157h4m-4 12h4m22-12h4m-4 12h4"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-gift-ribbon"
      />
      <circle cy="-52" r="25" className="fill-tint-mustard" />
      <circle cy="-8" r="34" className="fill-tint-mustard" />
      <rect x="-6" y="-140" width="12" height="82" className="fill-parcel-edge" />
      <circle cy="-46" r="10" className="fill-footer" />
      <path d="M-2-140V20M2-140V20" strokeWidth="1" className="stroke-gift-ribbon" />
    </g>
  )
}

function Pinwheel(): React.JSX.Element {
  return (
    <g>
      <rect x="-2.5" y="-122" width="5" height="160" rx="2.5" className="fill-gift-ribbon" />
      <g transform="translate(0 -122) rotate(12)">
        {PINWHEEL_BLADES.map(({ degrees, className }) => (
          <g key={degrees} transform={`rotate(${String(degrees)})`} className={className}>
            <path d="M0 0V-40C16-40 28-28 28-12z" />
            <path d="M0 0L28-12 12-2z" className="fill-gift-ribbon/50" />
          </g>
        ))}
        <circle r="5" className="fill-footer" />
      </g>
    </g>
  )
}

function TeddyBear(): React.JSX.Element {
  return (
    <g>
      <g className="fill-parcel-right">
        <circle cx="-23" cy="-85" r="13" />
        <circle cx="23" cy="-85" r="13" />
        <ellipse cy="-1" rx="36" ry="38" />
        <ellipse cx="-34" cy="-20" rx="11" ry="18" transform="rotate(38 -34 -20)" />
        <ellipse cx="34" cy="-20" rx="11" ry="18" transform="rotate(-38 34 -20)" />
        <circle cy="-62" r="33" />
      </g>
      <g className="fill-parcel-tape-top">
        <circle cx="-23" cy="-85" r="6.5" />
        <circle cx="23" cy="-85" r="6.5" />
        <ellipse cy="-51" rx="15" ry="12" />
      </g>
      <PlushFace />
      <g transform="translate(0 -26) scale(.36) translate(-50 -46)" className="text-brand">
        <BowGlyph />
      </g>
    </g>
  )
}

function Rabbit(): React.JSX.Element {
  return (
    <g>
      <g className="fill-gift-ribbon">
        <ellipse cx="-15" cy="-104" rx="10" ry="31" transform="rotate(-8 -15 -104)" />
        <ellipse cx="17" cy="-104" rx="10" ry="31" transform="rotate(14 17 -104)" />
        <ellipse cy="-1" rx="34" ry="38" />
        <circle cy="-58" r="31" />
      </g>
      <g className="fill-tint-rose/60">
        <ellipse cx="-15" cy="-102" rx="4.5" ry="21" transform="rotate(-8 -15 -104)" />
        <ellipse cx="17" cy="-102" rx="4.5" ry="21" transform="rotate(14 17 -104)" />
        <circle cx="-19" cy="-50" r="5" />
        <circle cx="19" cy="-50" r="5" />
      </g>
      <PlushFace />
      <g transform="translate(0 -24) scale(.34) translate(-50 -46)" className="text-tint-sky">
        <BowGlyph />
      </g>
    </g>
  )
}

function PlushFace(): React.JSX.Element {
  return (
    <>
      <g className="fill-footer">
        <circle cx="-12" cy="-67" r="3.5" />
        <circle cx="12" cy="-67" r="3.5" />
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

function Robot(): React.JSX.Element {
  return (
    <g>
      <path d="M0-94v-16" strokeWidth="4" strokeLinecap="round" className="stroke-footer" />
      <circle cy="-113" r="6" className="fill-brand" />
      <rect x="-42" y="-76" width="84" height="20" rx="6" className="fill-footer" />
      <rect x="-34" y="-96" width="68" height="58" rx="14" className="fill-tint-sky" />
      <rect x="-25" y="-85" width="50" height="34" rx="9" className="fill-gift-ribbon" />
      <g className="fill-footer">
        <circle cx="-11" cy="-71" r="5" />
        <circle cx="11" cy="-71" r="5" />
      </g>
      <path
        d="M-8-60c5 4 11 4 16 0"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-footer"
      />
      <rect x="-9" y="-40" width="18" height="12" className="fill-footer" />
      <rect x="-32" y="-31" width="64" height="60" rx="10" className="fill-tint-sky" />
      <circle cx="-14" cy="-16" r="5" className="fill-brand" />
      <circle cy="-16" r="5" className="fill-tint-mustard" />
      <circle cx="14" cy="-16" r="5" className="fill-tint-mint" />
    </g>
  )
}

function Cake(): React.JSX.Element {
  return (
    <g>
      {CANDLE_POSITIONS.map((x) => (
        <g key={x} transform={`translate(${String(x)} -82)`}>
          <rect x="-3" y="-16" width="6" height="22" className="fill-tint-sky" />
          <path d="M0-34c7 8 6 15 0 15s-7-7 0-15z" className="fill-tint-mustard" />
        </g>
      ))}
      <rect x="-32" y="-78" width="64" height="40" rx="8" className="fill-gift-ribbon" />
      <path
        d="M-32-70a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v10a8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0z"
        className="fill-brand"
      />
      <rect x="-44" y="-40" width="88" height="60" rx="8" className="fill-parcel-tape-top" />
      <path
        d="M-44-32a8 8 0 0 1 8-8h72a8 8 0 0 1 8 8v8a11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0z"
        className="fill-tint-rose"
      />
    </g>
  )
}

function Plant(): React.JSX.Element {
  return (
    <g>
      <g className="fill-tint-mint">
        <path d="M0 6c-14-26-12-52 2-74 14 22 14 48-2 74z" />
        <path d="M0 6c2-28 14-44 36-50 2 26-12 44-36 50z" />
        <path d="M0 6c-22-8-34-24-34-48 22 8 34 24 34 48z" />
      </g>
      <path
        d="M0 4c-2-22-1-38 2-54M2 4c6-18 14-28 24-36M-2 4c-6-16-13-26-22-34"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-gift-ribbon/60"
      />
    </g>
  )
}

function Books(): React.JSX.Element {
  return (
    <g>
      <rect x="-24" y="-56" width="20" height="90" rx="3" className="fill-brand" />
      <path d="M-24-44h20m-20 6h20" strokeWidth="2.5" className="stroke-gift-ribbon" />
      <g transform="rotate(9)">
        <rect x="-1" y="-48" width="22" height="90" rx="3" className="fill-tint-mint" />
        <rect x="4" y="-36" width="12" height="16" rx="2" className="fill-gift-ribbon" />
      </g>
    </g>
  )
}

function Ball(): React.JSX.Element {
  return (
    <g transform="translate(0 -20) rotate(-18)">
      <circle r="28" className="fill-gift-ribbon" />
      <path d="M0-28A28 28 0 0 1 24.2-14L0 0z" className="fill-brand" />
      <path d="M24.2 14A28 28 0 0 1 0 28V0z" className="fill-tint-mustard" />
      <path d="M-24.2 14A28 28 0 0 1-24.2-14L0 0z" className="fill-tint-sky" />
      <circle r="5" className="fill-gift-ribbon" />
    </g>
  )
}

function Letter(): React.JSX.Element {
  return (
    <g transform="rotate(-8)">
      <rect x="-32" y="-48" width="64" height="70" rx="5" className="fill-gift-ribbon" />
      <path
        d="M-30-46L0-20l30-26"
        fill="none"
        strokeWidth="2.5"
        strokeLinejoin="round"
        className="stroke-tint-rose"
      />
      <path
        d="M0-12c-7-5-11-9-11-14a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-4 9-11 14z"
        className="fill-brand"
      />
    </g>
  )
}

function Camera(): React.JSX.Element {
  return (
    <g transform="rotate(7)">
      <rect x="-14" y="-56" width="28" height="16" rx="5" className="fill-footer" />
      <rect x="-32" y="-46" width="64" height="60" rx="9" className="fill-tint-lilac" />
      <rect x="-32" y="-36" width="64" height="6" className="fill-gift-ribbon/50" />
      <circle cy="-20" r="17" className="fill-gift-ribbon" />
      <circle cy="-20" r="11" className="fill-footer" />
      <circle cx="-4" cy="-24" r="3" className="fill-gift-ribbon" />
    </g>
  )
}
