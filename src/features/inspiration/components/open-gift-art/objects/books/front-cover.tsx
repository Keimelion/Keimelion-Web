import { STAR } from './pictures'

export function FrontCover(): React.JSX.Element {
  return (
    <g>
      <rect y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
      <rect y="-62" width="5" height="62" rx="2" className="fill-footer/20" />
      <rect x="11" y="-54" width="23" height="26" rx="3" className="fill-gift-ribbon" />
      <path d={STAR.path} transform="translate(22.5 -41) scale(.8)" className={STAR.className} />
    </g>
  )
}
