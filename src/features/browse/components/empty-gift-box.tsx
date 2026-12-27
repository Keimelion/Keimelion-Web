export function EmptyGiftBox(): React.JSX.Element {
  return (
    <svg viewBox="0 0 160 132" className="h-auto w-40 overflow-visible">
      <ellipse cx="80" cy="124" rx="56" ry="6" className="fill-parcel-shadow" />
      <path d="M34 58h92v56a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z" className="fill-object-pink" />
      <path d="M34 58h92l-10 12H44z" className="fill-object-wine" />
      <g className="fill-object-ink">
        <circle cx="66" cy="90" r="4" />
        <circle cx="94" cy="90" r="4" />
      </g>
      <path
        d="M70 107c5-7 15-7 20 0"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-object-ink"
      />
      <g transform="rotate(-16 40 44)">
        <rect x="24" y="34" width="104" height="18" rx="6" className="fill-object-raspberry" />
        <rect x="68" y="34" width="16" height="18" className="fill-object-cream" />
        <path
          d="M76 33C66 12 44 8 42 22c-1 11 18 14 34 11zM76 33c10-21 32-25 34-11 1 11-18 14-34 11z"
          className="fill-object-raspberry"
        />
        <circle cx="76" cy="32" r="6" className="fill-object-wine" />
      </g>
    </svg>
  )
}
