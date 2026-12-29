export const BALL_RADIUS = 28

export function BallDrawing(): React.JSX.Element {
  return (
    <>
      <circle r={BALL_RADIUS} className="fill-gift-ribbon" />
      <path d="M0-28A28 28 0 0 1 24.2-14L0 0z" className="fill-brand" />
      <path d="M24.2 14A28 28 0 0 1 0 28V0z" className="fill-tint-mustard" />
      <path d="M-24.2 14A28 28 0 0 1-24.2-14L0 0z" className="fill-tint-sky" />
      <circle r="5" className="fill-gift-ribbon" />
    </>
  )
}
