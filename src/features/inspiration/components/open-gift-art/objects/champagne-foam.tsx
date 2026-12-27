import { motion } from 'motion/react'

const BURST_DELAY_S = 0.12
const SPRAY = [
  { x: -46, height: -44, delay: 0, radius: 4 },
  { x: 40, height: -50, delay: 0.05, radius: 5 },
  { x: -24, height: -66, delay: 0.1, radius: 5.5 },
  { x: 20, height: -72, delay: 0.16, radius: 4 },
  { x: -8, height: -82, delay: 0.2, radius: 5 },
  { x: 54, height: -34, delay: 0.26, radius: 3.5 },
  { x: -56, height: -30, delay: 0.32, radius: 3.5 },
  { x: 8, height: -60, delay: 0.4, radius: 4.5 },
  { x: -34, height: -48, delay: 0.48, radius: 4 },
  { x: 32, height: -44, delay: 0.56, radius: 4 },
] as const
const DROPLET_S = 1
const HEAD_BUBBLES = [
  { x: -9, y: -148, radius: 7 },
  { x: 9, y: -149, radius: 7.5 },
  { x: 0, y: -155, radius: 9 },
  { x: -14, y: -141, radius: 5.5 },
  { x: 14, y: -140, radius: 6 },
] as const
const STREAMS = [
  'M-13-144h9v44c0 12-1 22-5 22s-5-9-6-20c-1-14 2-26 2-46z',
  'M4-144h10c0 24 7 44 7 74 0 9-2 14-5 14s-5-6-5-15c0-24-7-44-7-73z',
] as const
const HEAD_FOAM = {
  scale: [0, 1.2, 0.95, 1.1, 1, 0],
  transition: { duration: 2, delay: BURST_DELAY_S, times: [0, 0.12, 0.3, 0.5, 0.8, 1] },
}
const FLOW = { scaleY: [0, 0.5, 1, 1], opacity: [1, 1, 1, 0] }
const FLOW_S = 2.1

export function ChampagneFoam(): React.JSX.Element {
  return (
    <g className="pointer-events-none fill-gift-ribbon">
      {SPRAY.map(({ x, height, delay, radius }) => (
        <motion.circle
          key={x}
          cy="-150"
          r={radius}
          initial={{ opacity: 0 }}
          animate={{ x: [0, x * 0.6, x], y: [0, height, height + 78], opacity: [1, 1, 0] }}
          transition={{
            duration: DROPLET_S,
            delay: BURST_DELAY_S + delay,
            times: [0, 0.42, 1],
            ease: ['easeOut', 'easeIn'],
          }}
        />
      ))}
      {STREAMS.map((path, order) => (
        <motion.path
          key={path}
          d={path}
          style={{ originY: 0 }}
          initial={{ scaleY: 0 }}
          animate={FLOW}
          transition={{
            duration: FLOW_S,
            delay: BURST_DELAY_S + order * 0.15,
            times: [0, 0.2, 0.6, 1],
            ease: 'easeOut',
          }}
        />
      ))}
      <motion.g initial={{ scale: 0 }} animate={HEAD_FOAM} style={{ originY: 1 }}>
        {HEAD_BUBBLES.map(({ x, y, radius }) => (
          <circle key={x} cx={x} cy={y} r={radius} />
        ))}
      </motion.g>
    </g>
  )
}
