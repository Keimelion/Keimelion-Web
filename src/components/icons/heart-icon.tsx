import { LineIcon, LineIconWeights } from './line-icon'
import type { LineIconProps } from './line-icon'

export function HeartIcon({
  weight = LineIconWeights.REGULAR,
  ...props
}: LineIconProps): React.JSX.Element {
  return (
    <LineIcon weight={weight} {...props}>
      <path d="M36 58S12 44 12 28a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" />
    </LineIcon>
  )
}
