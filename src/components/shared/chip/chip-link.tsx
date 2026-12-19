import Link from 'next/link'
import { cn } from '@/lib/utils'
import { CHIP_CLASS_NAME } from './chip-styles'

interface ChipLinkProps extends Omit<React.ComponentProps<typeof Link>, 'aria-current'> {
  isCurrent: boolean
}

export function ChipLink({ isCurrent, className, ...props }: ChipLinkProps): React.JSX.Element {
  return (
    <Link
      aria-current={isCurrent ? 'page' : undefined}
      className={cn(CHIP_CLASS_NAME, className)}
      {...props}
    />
  )
}
