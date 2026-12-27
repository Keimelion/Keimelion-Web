import { AnimateOnChange } from './animate-on-change'

const JACK_REACHES_THE_TOP_S = 0.4
const JUMP = { y: [0, 3, -22, 0, -7, 0], rotate: [0, 0, -7, 5, -2, 0] }
const JUMP_OPTIONS = { duration: 0.75, delay: JACK_REACHES_THE_TOP_S }

interface StartleProps {
  frights: number
  children: React.ReactNode
}

export function Startle({ frights, children }: StartleProps): React.JSX.Element {
  return (
    <AnimateOnChange trigger={frights} keyframes={JUMP} options={JUMP_OPTIONS}>
      {children}
    </AnimateOnChange>
  )
}
