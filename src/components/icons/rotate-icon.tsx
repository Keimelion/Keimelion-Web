import { LineIcon, LineIconWeights } from './line-icon'
import type { LineIconProps } from './line-icon'

export function RotateIcon({
  weight = LineIconWeights.REGULAR,
  ...props
}: LineIconProps): React.JSX.Element {
  return (
    <LineIcon weight={weight} {...props}>
      <path d="M50 36a19 19 0 1 1-6-16l7 7" />
      <path d="M51 12v15H36" />
    </LineIcon>
  )
}
