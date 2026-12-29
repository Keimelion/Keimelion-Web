import type { Easing } from 'motion/react'
import { BALL_RADIUS } from './ball-drawing'
import { strikeBall } from './strike-ball'
import type { Strike } from './strike-ball'

const GROUND_RADII = 3.2
const SECONDS_PER_ROOT_RADIUS = 0.2
const REBOUND_LOSS = { min: 0.4, max: 0.65 } as const
const REBOUND_COUNT = { min: 1, max: 3 } as const
const RETURN_BOUNCE_PX = { min: 24, max: 74 } as const
const DEGREES_PER_RADIAN = 180 / Math.PI

interface Path {
  heights: number[]
  times: number[]
  eases: Easing[]
  duration: number
}

export interface Flight {
  centerX: number
  centerY: number
  radius: number
  degrees: number
  path: Path
  drift: number
  spinDegrees: number
  dropHeight: number
  returnBounce: number
}

export function measureFlight(ball: SVGGElement, pointer: { x: number; y: number }): Flight | null {
  const matrix = ball.getScreenCTM()
  if (matrix === null) return null
  const scale = Math.hypot(matrix.a, matrix.b)
  const radius = BALL_RADIUS * scale
  const fallRadii = (Math.max(window.innerHeight - matrix.f, 0) + radius * 2) / radius
  const strike = strikeBall({
    x: (pointer.x - matrix.e) / radius,
    y: (pointer.y - matrix.f) / radius,
  })
  const path = buildPath(strike, fallRadii)
  const driftRadii = strike.speedRadiiPerS * path.duration
  return {
    centerX: matrix.e,
    centerY: matrix.f,
    radius,
    degrees: Math.atan2(matrix.b, matrix.a) * DEGREES_PER_RADIAN,
    path,
    drift: driftRadii * radius,
    spinDegrees: driftRadii * DEGREES_PER_RADIAN,
    dropHeight: (Math.max(matrix.f, 0) + radius * 2) / scale,
    returnBounce: pickBetween(RETURN_BOUNCE_PX),
  }
}

function buildPath({ jumpRadii, firstReboundRadii }: Strike, fallRadii: number): Path {
  const loss = pickBetween(REBOUND_LOSS)
  const reboundCount = Math.round(pickBetween(REBOUND_COUNT))
  const rebounds = Array.from(
    { length: reboundCount },
    (_, position) => firstReboundRadii * loss ** position,
  )
  const landings = [...rebounds.map(() => GROUND_RADII), Math.max(fallRadii, GROUND_RADII)]
  const peaks = [-jumpRadii, ...rebounds.map((rebound) => GROUND_RADII - rebound)]
  const heights = [0, ...peaks.flatMap((peak, position) => [peak, landings[position] ?? fallRadii])]
  const elapsed = heights.reduce<number[]>((moments, height, position) => {
    const travelled = Math.abs(height - (heights[position - 1] ?? height))
    return [...moments, (moments.at(-1) ?? 0) + Math.sqrt(travelled) * SECONDS_PER_ROOT_RADIUS]
  }, [])
  const duration = elapsed.at(-1) ?? 0
  return {
    heights,
    times: elapsed.map((moment) => moment / duration),
    eases: heights.slice(1).map((_, position) => (position % 2 === 0 ? 'easeOut' : 'easeIn')),
    duration,
  }
}

function pickBetween({ min, max }: { min: number; max: number }): number {
  return min + Math.random() * (max - min)
}
