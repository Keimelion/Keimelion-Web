export function PotBody(): React.JSX.Element {
  return (
    <g>
      <rect className="fill-object-wine" x="8" y="66" width="104" height="13" rx="6" />
      <path
        className="fill-object-raspberry"
        d="M18 60h84v38a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18z"
      />
      <path
        className="stroke-object-cream"
        d="M28 66v30"
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".35"
      />
    </g>
  )
}
