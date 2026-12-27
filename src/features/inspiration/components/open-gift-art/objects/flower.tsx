const FULL_TURN_DEGREES = 360

interface FlowerProps {
  petalPath: string
  petalCount: number
  heartRadius: number
  className: string
}

export function Flower({
  petalPath,
  petalCount,
  heartRadius,
  className,
}: FlowerProps): React.JSX.Element {
  return (
    <g>
      {Array.from({ length: petalCount }, (_, petal) => (
        <path
          key={petal}
          d={petalPath}
          transform={`rotate(${String((petal * FULL_TURN_DEGREES) / petalCount)})`}
          className={className}
        />
      ))}
      <circle r={heartRadius} className="fill-gift-ribbon" />
    </g>
  )
}
