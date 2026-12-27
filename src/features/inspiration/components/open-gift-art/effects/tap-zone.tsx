interface TapZoneProps {
  name: string
  onTap: () => void
  children: React.ReactNode
}

export function TapZone({ name, onTap, children }: TapZoneProps): React.JSX.Element {
  return (
    <g
      data-gift-object={name}
      className="transition-[filter] motion-safe:cursor-pointer motion-safe:hover:brightness-110"
      onClick={onTap}
    >
      {children}
    </g>
  )
}
