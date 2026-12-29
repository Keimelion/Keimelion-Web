import { AppLink } from '@/components/shared/app-link'
import { buildFilterPillClassName } from './filter-pill-styles'

interface FilterPillLinkProps extends Omit<React.ComponentProps<typeof AppLink>, 'aria-current'> {
  isCurrent: boolean
  colorClassName: string
}

export function FilterPillLink({
  isCurrent,
  colorClassName,
  className,
  ...props
}: FilterPillLinkProps): React.JSX.Element {
  return (
    <AppLink
      aria-current={isCurrent ? 'page' : undefined}
      className={buildFilterPillClassName({ isSelected: isCurrent, colorClassName, className })}
      {...props}
    />
  )
}
