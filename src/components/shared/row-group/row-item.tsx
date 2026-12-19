interface RowItemProps {
  children: React.ReactNode
}

export function RowItem({ children }: RowItemProps): React.JSX.Element {
  return (
    <li className="relative not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-[66px] not-first:before:h-px not-first:before:bg-surface">
      {children}
    </li>
  )
}
