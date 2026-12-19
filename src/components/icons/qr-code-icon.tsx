import { LineIcon, LineIconWeights } from './line-icon'
import type { LineIconProps } from './line-icon'

export function QrCodeIcon({
  weight = LineIconWeights.REGULAR,
  ...props
}: LineIconProps): React.JSX.Element {
  return (
    <LineIcon weight={weight} {...props}>
      <rect x="12" y="12" width="18" height="18" rx="4" />
      <rect x="42" y="12" width="18" height="18" rx="4" />
      <rect x="12" y="42" width="18" height="18" rx="4" />
      <path d="M42 42h4M56 42h4M42 52v8M51 51h9v9M51 60h0" />
    </LineIcon>
  )
}
