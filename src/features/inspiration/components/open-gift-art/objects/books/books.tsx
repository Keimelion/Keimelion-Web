import { useState } from 'react'
import { useIsStill } from '../../effects/still-context'
import { FrontCover } from './front-cover'
import { OpenBook } from './open-book'

export function Books(): React.JSX.Element {
  const isStill = useIsStill()
  const [isReading, setIsReading] = useState(false)

  function openBook(): void {
    if (!isStill) setIsReading(true)
  }

  function putBookBack(): void {
    setIsReading(false)
  }

  return (
    <g onClick={openBook}>
      <rect x="-32" y="-62" width="18" height="96" rx="3" className="fill-brand" />
      <path d="M-32-50h18m-18 6h18" strokeWidth="2.5" className="stroke-gift-ribbon" />
      <g transform="translate(-10 10) rotate(7)">
        {isReading ? <OpenBook onDone={putBookBack} /> : <FrontCover />}
      </g>
    </g>
  )
}
