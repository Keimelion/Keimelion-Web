import { motion, useAnimate } from 'motion/react'
import type { AnimationOptions, DOMKeyframesDefinition } from 'motion/react'
import { useEffect } from 'react'
import { useIsStill } from './still-context'

interface AnimateOnChangeProps {
  trigger: number
  keyframes: DOMKeyframesDefinition
  options: AnimationOptions
  children: React.ReactNode
}

export function AnimateOnChange({
  trigger,
  keyframes,
  options,
  children,
}: AnimateOnChangeProps): React.JSX.Element {
  const isStill = useIsStill()
  const [scope, animate] = useAnimate<SVGGElement>()

  useEffect(() => {
    if (trigger === 0 || isStill) return
    const playing = animate(scope.current, keyframes, options)
    return () => {
      playing.stop()
    }
  }, [animate, keyframes, options, scope, isStill, trigger])

  return (
    <motion.g ref={scope} style={{ originY: 1 }}>
      {children}
    </motion.g>
  )
}
