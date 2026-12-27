import { motion } from 'motion/react'
import { useShouldReduceMotion } from '@/lib/motion'

const NIGHTFALL = { duration: 0.9, delay: 0.15, ease: 'easeInOut' } as const
const STAR_PATH = 'M0-6l1.6 4.4L6 0 1.6 1.6 0 6l-1.6-4.4L-6 0l4.4-1.6z'
const TWINKLE_S = 2.4
const STARS = [
  { x: 210, y: 34, scale: 1.1, delay: 0 },
  { x: 176, y: 44, scale: 0.6, delay: 0.8 },
  { x: 246, y: 50, scale: 0.7, delay: 1.5 },
  { x: 124, y: 88, scale: 0.7, delay: 1.1 },
  { x: 300, y: 92, scale: 0.8, delay: 0.4 },
  { x: 104, y: 146, scale: 0.8, delay: 1.8 },
  { x: 316, y: 158, scale: 0.6, delay: 0.9 },
  { x: 208, y: 70, scale: 0.5, delay: 1.3 },
] as const

interface NightSkyProps {
  skyPath: string
  isNight: boolean
}

export function NightSky({ skyPath, isNight }: NightSkyProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.g
      initial={false}
      animate={{ opacity: isNight ? 1 : 0 }}
      transition={NIGHTFALL}
      className="pointer-events-none"
    >
      <path d={skyPath} className="fill-footer/55" />
      {isNight
        ? STARS.map(({ x, y, scale, delay }) => (
            <g
              key={`${String(x)}-${String(y)}`}
              transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`}
            >
              <motion.path
                d={STAR_PATH}
                className="fill-gift-mustard"
                {...(shouldReduceMotion
                  ? {}
                  : {
                      animate: { scale: [1, 0.6, 1], opacity: [1, 0.5, 1] },
                      transition: {
                        duration: TWINKLE_S,
                        delay,
                        ease: 'easeInOut',
                        repeat: Infinity,
                      },
                    })}
              />
            </g>
          ))
        : null}
    </motion.g>
  )
}
