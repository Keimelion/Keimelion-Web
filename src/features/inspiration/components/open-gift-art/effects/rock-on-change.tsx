import { useMemo } from 'react'
import { AnimateOnChange } from './animate-on-change'

const ROCK_OPTIONS = { duration: 1.4, ease: 'easeInOut' } as const
const ROCK_FACTORS = [0, 1, -0.7, 0.45, -0.2, 0]

interface RockOnChangeProps {
  trigger: number
  degrees: number
  children: React.ReactNode
}

export function RockOnChange({ trigger, degrees, children }: RockOnChangeProps): React.JSX.Element {
  const keyframes = useMemo(
    () => ({ rotate: ROCK_FACTORS.map((factor) => factor * degrees) }),
    [degrees],
  )
  return (
    <AnimateOnChange trigger={trigger} keyframes={keyframes} options={ROCK_OPTIONS}>
      {children}
    </AnimateOnChange>
  )
}
