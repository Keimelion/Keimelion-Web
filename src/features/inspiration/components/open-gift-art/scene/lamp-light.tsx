import { motion } from 'motion/react'
import { useId } from 'react'

export const LIGHT_FADE = { duration: 0.8, delay: 0.15, ease: 'easeInOut' } as const

interface LampLightProps {
  isLit: boolean
}

export function LampLight({ isLit }: LampLightProps): React.JSX.Element {
  const beamId = useId()
  const haloId = useId()
  return (
    <motion.g
      initial={false}
      animate={{ opacity: isLit ? 1 : 0 }}
      transition={LIGHT_FADE}
      className="pointer-events-none text-gift-mustard"
    >
      <defs>
        <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="currentColor" stopOpacity="0.36" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={haloId}>
          <stop offset="0.3" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cy="-120" r="78" fill={`url(#${haloId})`} />
      <path d="M-38-96h76L104 120H-104z" fill={`url(#${beamId})`} />
    </motion.g>
  )
}
