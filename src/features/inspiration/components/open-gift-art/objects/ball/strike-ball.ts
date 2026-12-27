const LOWEST_VISIBLE_HIT = 0.7
const MAX_SPEED_RADII_PER_S = 7
const SPEED_JITTER_RADII_PER_S = 0.8
const JUMP_RADII = { min: 2.2, max: 6 } as const
const FIRST_REBOUND_RADII = { min: 1.2, max: 3.2 } as const
const POWER_JITTER = 0.12

export interface BallHit {
  x: number
  y: number
}

export interface Strike {
  speedRadiiPerS: number
  jumpRadii: number
  firstReboundRadii: number
}

export function strikeBall(hit: BallHit): Strike {
  const side = clamp(hit.x, -1, 1)
  const lift = (clamp(hit.y, -1, LOWEST_VISIBLE_HIT) + 1) / (LOWEST_VISIBLE_HIT + 1)
  return {
    speedRadiiPerS: -side * MAX_SPEED_RADII_PER_S + pickJitter(SPEED_JITTER_RADII_PER_S),
    jumpRadii: scaleByLift(JUMP_RADII, lift),
    firstReboundRadii: scaleByLift(FIRST_REBOUND_RADII, lift),
  }
}

function scaleByLift({ min, max }: { min: number; max: number }, lift: number): number {
  return (min + lift * (max - min)) * (1 + pickJitter(POWER_JITTER))
}

function pickJitter(amplitude: number): number {
  return (Math.random() * 2 - 1) * amplitude
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
