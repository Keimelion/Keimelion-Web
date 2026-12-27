import { motion } from 'motion/react'
import type { Easing } from 'motion/react'
import { useRef, useState } from 'react'
import { useIsStill } from '../../effects/still-context'
import { BallDrawing } from './ball-drawing'
import { LeavingBall } from './leaving-ball'
import { measureFlight } from './measure-flight'
import type { Flight } from './measure-flight'

const RETURN_S = 1.5
const LONGEST_FLIGHT_S = 3.9
export const BALL_DURATION_S = LONGEST_FLIGHT_S + RETURN_S
const RETURN_TIMES = [0, 0.42, 0.6, 0.76, 0.87, 0.95, 1]
const RETURN_EASES: Easing[] = ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut']
const RETURN_BOUNCE_LOSS = 0.35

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
