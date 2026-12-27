import { motion } from 'motion/react'
import type { Easing } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useIsStill } from './still-context'
import { strikeBall } from './strike-ball'
import type { Strike } from './strike-ball'

const RADIUS = 28
const RETURN_S = 1.5
const RETURN_TIMES = [0, 0.42, 0.6, 0.76, 0.87, 0.95, 1]
const RETURN_EASES: Easing[] = ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut']
const GROUND_RADII = 3.2
const SECONDS_PER_ROOT_RADIUS = 0.2
const REBOUND_LOSS = { min: 0.4, max: 0.65 } as const
const REBOUND_COUNT = { min: 1, max: 3 } as const
const RETURN_BOUNCE_PX = { min: 24, max: 74 } as const
const RETURN_BOUNCE_LOSS = 0.35
const DEGREES_PER_RADIAN = 180 / Math.PI

interface Path {
  heights: number[]
  times: number[]
  eases: Easing[]
  duration: number
}

interface Flight {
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

const BallStages = { RESTING: 'resting', LEAVING: 'leaving', RETURNING: 'returning' } as const
type BallStage = (typeof BallStages)[keyof typeof BallStages]

export function Ball(): React.JSX.Element {
  const isStill = useIsStill()
  const ballRef = useRef<SVGGElement>(null)
  const [stage, setStage] = useState<BallStage>(BallStages.RESTING)
  const [flight, setFlight] = useState<Flight | null>(null)

  function throwBall(event: React.MouseEvent): void {
    if (isStill || stage !== BallStages.RESTING || ballRef.current === null) return
    const nextFlight = measureFlight(ballRef.current, { x: event.clientX, y: event.clientY })
    if (nextFlight === null) return
    setFlight(nextFlight)
    setStage(BallStages.LEAVING)
  }

  function dropFromAbove(): void {
    setStage(BallStages.RETURNING)
  }

  function rest(): void {
    setStage(BallStages.RESTING)
    setFlight(null)
  }

  return (
    <g onClick={throwBall}>
      {stage === BallStages.RETURNING && flight !== null ? (
        <motion.g
          initial={{ y: -flight.dropHeight }}
          animate={{
            y: [
              -flight.dropHeight,
              0,
              -flight.returnBounce,
              0,
              -flight.returnBounce * RETURN_BOUNCE_LOSS,
              0,
              0,
            ],
          }}
          transition={{ duration: RETURN_S, times: RETURN_TIMES, ease: RETURN_EASES }}
          onAnimationComplete={rest}
        >
          <RestingBall ballRef={null} />
        </motion.g>
      ) : (
        <g className={stage === BallStages.LEAVING ? 'invisible' : undefined}>
          <RestingBall ballRef={ballRef} />
        </g>
      )}
      {stage === BallStages.LEAVING && flight !== null ? (
        <LeavingBall flight={flight} onGone={dropFromAbove} />
      ) : null}
    </g>
  )
}

function measureFlight(ball: SVGGElement, pointer: { x: number; y: number }): Flight | null {
  const matrix = ball.getScreenCTM()
  if (matrix === null) return null
  const scale = Math.hypot(matrix.a, matrix.b)
  const radius = RADIUS * scale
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

interface RestingBallProps {
  ballRef: React.RefObject<SVGGElement | null> | null
}

function RestingBall({ ballRef }: RestingBallProps): React.JSX.Element {
  return (
    <g ref={ballRef} transform="translate(0 -20) rotate(-18)">
      <BallDrawing />
    </g>
  )
}

interface LeavingBallProps {
  flight: Flight
  onGone: () => void
}

function LeavingBall({ flight, onGone }: LeavingBallProps): React.JSX.Element {
  const { centerX, centerY, radius, degrees, path, drift, spinDegrees } = flight

  useEffect(() => {
    window.addEventListener('scroll', onGone, { once: true, passive: true })
    return () => {
      window.removeEventListener('scroll', onGone)
    }
  }, [onGone])

  return createPortal(
    <motion.svg
      aria-hidden="true"
      viewBox={`${String(-RADIUS)} ${String(-RADIUS)} ${String(RADIUS * 2)} ${String(RADIUS * 2)}`}
      className="pointer-events-none fixed z-50"
      style={{
        left: centerX - radius,
        top: centerY - radius,
        width: radius * 2,
        height: radius * 2,
      }}
      initial={{ x: 0, y: 0, rotate: degrees }}
      animate={{
        x: drift,
        y: path.heights.map((height) => height * radius),
        rotate: degrees + spinDegrees,
      }}
      transition={{
        duration: path.duration,
        times: path.times,
        ease: path.eases,
        x: { duration: path.duration, ease: 'linear' },
        rotate: { duration: path.duration, ease: 'linear' },
      }}
      onAnimationComplete={onGone}
    >
      <BallDrawing />
    </motion.svg>,
    document.body,
  )
}

function BallDrawing(): React.JSX.Element {
  return (
    <>
      <circle r={RADIUS} className="fill-gift-ribbon" />
      <path d="M0-28A28 28 0 0 1 24.2-14L0 0z" className="fill-brand" />
      <path d="M24.2 14A28 28 0 0 1 0 28V0z" className="fill-tint-mustard" />
      <path d="M-24.2 14A28 28 0 0 1-24.2-14L0 0z" className="fill-tint-sky" />
      <circle r="5" className="fill-gift-ribbon" />
    </>
  )
}
