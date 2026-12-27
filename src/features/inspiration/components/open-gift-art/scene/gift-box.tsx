interface GiftBoxProps {
  paperId: string
  rimClassName: string
}

export function GiftBox({ paperId, rimClassName }: GiftBoxProps): React.JSX.Element {
  return (
    <g>
      <path
        d="M128 206h164v72a10 10 0 0 1-10 10H138a10 10 0 0 1-10-10z"
        fill={`url(#${paperId})`}
      />
      <rect x="128" y="206" width="164" height="5" fill="currentColor" className={rimClassName} />
    </g>
  )
}
