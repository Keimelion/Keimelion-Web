import { AnimateOnChange } from './animate-on-change'

const STEPS = {
  rotate: [0, -10, 10, -10, 10, -8, 8, 0],
  y: [0, -9, 0, -9, 0, -7, 0, 0],
}
const STEPS_OPTIONS = { duration: 2, delay: 0.15, ease: 'easeInOut' } as const

interface DanceProps {
  rattles: number
  children: React.ReactNode
}

export function Dance({ rattles, children }: DanceProps): React.JSX.Element {
  return (
    <AnimateOnChange trigger={rattles} keyframes={STEPS} options={STEPS_OPTIONS}>
      {children}
    </AnimateOnChange>
  )
}
