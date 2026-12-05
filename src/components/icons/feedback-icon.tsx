import { LineIcon, LineIconWeights } from './line-icon'
import type { LineIconProps } from './line-icon'

export function FeedbackIcon({
  weight = LineIconWeights.REGULAR,
  ...props
}: LineIconProps): React.JSX.Element {
  return (
    <LineIcon weight={weight} {...props}>
      <path d="M14 14h44a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H32l-12 10v-10h-6a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" />
      <path d="M36 22v22M24 33h24" />
    </LineIcon>
  )
}
