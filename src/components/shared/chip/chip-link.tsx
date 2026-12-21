import { AppLink } from '@/components/shared/app-link'
import { cn } from '@/lib/utils'
import { CHIP_CLASS_NAME } from './chip-styles'

interface ChipLinkProps extends Omit<React.ComponentProps<typeof AppLink>, 'aria-current'> {
  isCurrent: boolean
}

export function ChipLink({ isCurrent, className, ...props }: ChipLinkProps): React.JSX.Element {
  return (
    <AppLink
      aria-current={isCurrent ? 'page' : undefined}
      className={cn(CHIP_CLASS_NAME, className)}
      {...props}
    />
  )
}
