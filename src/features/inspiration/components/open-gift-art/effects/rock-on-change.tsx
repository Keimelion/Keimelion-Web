import { motion, useAnimate } from 'motion/react'
import { useEffect } from 'react'
import { useIsStill } from './still-context'

const ROCK_DURATION_S = 1.4
const ROCK_FACTORS = [0, 1, -0.7, 0.45, -0.2, 0]

interface RockOnChangeProps {
  trigger: number
  degrees: number
  children: React.ReactNode
}

export function RockOnChange({ trigger, degrees, children }: RockOnChangeProps): React.JSX.Element {
  const isStill = useIsStill()
  const [scope, animate] = useAnimate<SVGGElement>()

  useEffect(() => {
    if (trigger === 0 || isStill) return
    const rocking = animate(
      scope.current,
      { rotate: ROCK_FACTORS.map((factor) => factor * degrees) },
      { duration: ROCK_DURATION_S, ease: 'easeInOut' },
    )
    return () => {
      rocking.stop()
    }
  }, [animate, degrees, scope, isStill, trigger])

  return (
    <motion.g ref={scope} style={{ originY: 1 }}>
      {children}
    </motion.g>
  )
}
