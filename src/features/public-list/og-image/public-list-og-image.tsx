import { BowGeometry } from '@/components/icons'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import {
  OG_BRAND_COLOR,
  OG_HAND_COLOR,
  OG_INK_COLOR,
  OG_PAPER_COLORS,
  OG_RIBBON_COLOR,
} from './og-palette'

export const PUBLIC_LIST_OG_IMAGE_SIZE = { width: 1200, height: 630 }

const LONG_TITLE_LENGTH = 40
const TITLE_FONT_SIZE = 88
const LONG_TITLE_FONT_SIZE = 64
const KICKER_MAX_WIDTH = 860
const EDGE_HEIGHT = 36
const DOT_SPACING = 28

interface PublicListOgImageProps {
  title: string
  kicker: string
  appName: string
  paper: OccasionPaper
}

export function PublicListOgImage({
  title,
  kicker,
  appName,
  paper,
}: PublicListOgImageProps): React.JSX.Element {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 24,
        padding: '72px 88px 108px',
        position: 'relative',
        background: OG_PAPER_COLORS[paper],
        color: OG_INK_COLOR,
      }}
    >
      <OgBow />
      <div
        style={{ display: 'flex', maxWidth: KICKER_MAX_WIDTH, fontSize: 44, color: OG_HAND_COLOR }}
      >
        {kicker}
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: title.length > LONG_TITLE_LENGTH ? LONG_TITLE_FONT_SIZE : TITLE_FONT_SIZE,
          fontWeight: 800,
          letterSpacing: '-0.035em',
          lineHeight: 1.05,
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', fontSize: 32, fontWeight: 700, color: OG_BRAND_COLOR }}>
        {appName}
      </div>
      <OgPaperEdge paper={paper} />
    </div>
  )
}

function OgBow(): React.JSX.Element {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 100 100"
      style={{ position: 'absolute', top: 64, right: 88 }}
    >
      <g transform={BowGeometry.OFFSET_TRANSFORM} fill={OG_BRAND_COLOR}>
        <path d={BowGeometry.TAILS_PATH} />
        <path
          d={BowGeometry.LOOPS_PATH}
          fill="none"
          stroke={OG_BRAND_COLOR}
          strokeWidth={BowGeometry.LOOPS_STROKE_WIDTH}
          strokeLinejoin="round"
        />
        <circle
          cx={BowGeometry.KNOT_CENTER_X}
          cy={BowGeometry.KNOT_CENTER_Y}
          r={BowGeometry.KNOT_RADIUS}
        />
      </g>
    </svg>
  )
}

interface OgPaperEdgeProps {
  paper: OccasionPaper
}

function OgPaperEdge({ paper }: OgPaperEdgeProps): React.JSX.Element {
  const dotCount = Math.ceil(PUBLIC_LIST_OG_IMAGE_SIZE.width / DOT_SPACING)
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: EDGE_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        gap: DOT_SPACING / 2,
        paddingLeft: DOT_SPACING / 4,
        borderTop: `6px solid ${OG_RIBBON_COLOR}`,
        background: OG_PAPER_COLORS[paper],
      }}
    >
      {Array.from({ length: dotCount }, (_dot, position) => (
        <div
          key={position}
          style={{ width: 8, height: 8, borderRadius: 4, background: OG_RIBBON_COLOR }}
        />
      ))}
    </div>
  )
}
