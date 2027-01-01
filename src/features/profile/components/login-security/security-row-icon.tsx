import type { LineIconProps } from '@/components/icons'

interface SecurityRowIconProps {
  icon: React.ComponentType<LineIconProps>
}

export function SecurityRowIcon({ icon: Icon }: SecurityRowIconProps): React.JSX.Element {
  return <Icon className="hidden size-[18px] shrink-0 lg:block" />
}
