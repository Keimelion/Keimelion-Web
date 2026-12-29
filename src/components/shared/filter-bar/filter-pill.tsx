import { buildFilterPillClassName } from './filter-pill-styles'

interface FilterPillProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-pressed' | 'type'
> {
  isSelected: boolean
  colorClassName: string
}

export function FilterPill({
  isSelected,
  colorClassName,
  className,
  ...props
}: FilterPillProps): React.JSX.Element {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={buildFilterPillClassName({ isSelected, colorClassName, className })}
      {...props}
    />
  )
}
