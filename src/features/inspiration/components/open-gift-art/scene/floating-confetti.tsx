import { motion } from 'motion/react'

const TWINKLE_PERIOD_S = 3
const FLOAT_PERIOD_S = 4.5
const STARS = [
  {
    path: 'M60 96l3.5 8.5 8.5 3.5-8.5 3.5-3.5 8.5-3.5-8.5-8.5-3.5 8.5-3.5z',
    className: 'fill-tint-mustard',
    delay: 0,
  },
  { path: 'M412 112l3 7 7 3-7 3-3 7-3-7-7-3 7-3z', className: 'fill-brand', delay: 1.4 },
] as const
const FLOATING_BITS = [
  { x: 44, y: 160, width: 14, height: 6, degrees: -28, className: 'fill-brand', delay: 0.6 },
  { x: 352, y: 60, width: 14, height: 6, degrees: 32, className: 'fill-tint-sky', delay: 0 },
  { x: 71, y: 47, width: 10, height: 10, degrees: 0, className: 'fill-tint-rose', delay: 1.8 },
  { x: 407, y: 79, width: 10, height: 10, degrees: 0, className: 'fill-tint-mint', delay: 1.2 },
] as const

interface FloatingConfettiProps {
  shouldReduceMotion: boolean
}

export function FloatingConfetti({ shouldReduceMotion }: FloatingConfettiProps): React.JSX.Element {
  return (
    <g key={shouldReduceMotion ? 'still' : 'moving'} className="pointer-events-none">
      {STARS.map(({ path, className, delay }) => (
        <motion.path
          key={path}
          d={path}
          className={className}
          {...(shouldReduceMotion
            ? {}
            : {
                animate: { scale: [1, 0.65, 1], rotate: [0, 20, 0], opacity: [1, 0.6, 1] },
                transition: {
                  duration: TWINKLE_PERIOD_S,
                  delay,
                  ease: 'easeInOut',
                  repeat: Infinity,
                },
              })}
        />
      ))}
      {FLOATING_BITS.map(({ x, y, width, height, degrees, className, delay }) => (
        <g key={`${String(x)}-${String(y)}`} transform={`translate(${String(x)} ${String(y)})`}>
          <motion.rect
            width={width}
            height={height}
            rx={height / 2}
            className={className}
            initial={{ rotate: degrees }}
            {...(shouldReduceMotion
              ? {}
              : {
                  animate: { y: [0, -6, 0], rotate: [degrees, degrees + 14, degrees] },
                  transition: {
                    duration: FLOAT_PERIOD_S,
                    delay,
                    ease: 'easeInOut',
                    repeat: Infinity,
                  },
                })}
          />
        </g>
      ))}
    </g>
  )
}
