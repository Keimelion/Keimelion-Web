import { motion } from 'motion/react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { BALL_RADIUS, BallDrawing } from './ball-drawing'
import type { Flight } from './measure-flight'

interface LeavingBallProps {
  flight: Flight
  onGone: () => void
}

export function LeavingBall({ flight, onGone }: LeavingBallProps): React.JSX.Element {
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
      viewBox={`${String(-BALL_RADIUS)} ${String(-BALL_RADIUS)} ${String(BALL_RADIUS * 2)} ${String(BALL_RADIUS * 2)}`}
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
