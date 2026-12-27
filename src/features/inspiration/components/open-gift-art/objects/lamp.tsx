import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { LIGHT_FADE } from '../scene/lamp-light'

const PULL_CORD = {
  y: [0, 14, -7, 5, -2, 1, 0],
  transition: { duration: 1.1, times: [0, 0.2, 0.42, 0.6, 0.76, 0.9, 1] },
}
const SHADE_PATH = 'M-22-148h44l16 52h-76z'

interface LampProps {
  taps: number
}

export function Lamp({ taps }: LampProps): React.JSX.Element {
  const light = { opacity: taps % 2 === 1 ? 1 : 0 }
  return (
    <g>
      <rect x="-3" y="-100" width="6" height="140" rx="3" className="fill-footer" />
      <PlayOnce taps={taps} animation={PULL_CORD}>
        <path d="M22-126v50" strokeWidth="1.2" className="stroke-footer" />
        <circle cx="22" cy="-74" r="3.5" className="fill-brand" />
      </PlayOnce>
      <path d={SHADE_PATH} className="fill-tint-sky" />
      <motion.path
        d={SHADE_PATH}
        initial={false}
        animate={light}
        transition={LIGHT_FADE}
        className="fill-gift-mustard"
      />
      <path d="M-22-148h12l-8 52h-20z" className="fill-gift-ribbon/35" />
    </g>
  )
}
