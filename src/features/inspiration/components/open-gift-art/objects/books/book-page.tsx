import type { Picture } from './pictures'

const PAGE_SIDES = {
  left: {
    sheetPath: 'M0-59h-35a2 2 0 0 0-2 2v52a2 2 0 0 0 2 2H0z',
    foldPath: 'M-1.5-59v56',
    centerX: -19,
  },
  right: {
    sheetPath: 'M0-59h35a2 2 0 0 1 2 2v52a2 2 0 0 1-2 2H0z',
    foldPath: 'M1.5-59v56',
    centerX: 19,
  },
} as const

interface BookPageProps {
  side: keyof typeof PAGE_SIDES
  picture: Picture
}

export function BookPage({ side, picture }: BookPageProps): React.JSX.Element {
  const { sheetPath, foldPath, centerX } = PAGE_SIDES[side]
  return (
    <g>
      <path d={sheetPath} className="fill-gift-ribbon" />
      <path d={foldPath} strokeWidth="3" className="stroke-footer/10" />
      <g transform={`translate(${String(centerX)} -31)`}>
        <path d={picture.path} transform="translate(0 -10)" className={picture.className} />
        <path
          d="M-12 12h24m-24 7h16"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-footer/25"
        />
      </g>
    </g>
  )
}
