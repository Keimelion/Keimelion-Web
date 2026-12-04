'use client'

import { useEffect, useRef } from 'react'

interface ReservationOutcomeProps {
  art: React.ReactNode
  kicker: string | null
  title: string
  description: string
  shouldTakeFocus: boolean
  children: React.ReactNode
}

export function ReservationOutcome({
  art,
  kicker,
  title,
  description,
  shouldTakeFocus,
  children,
}: ReservationOutcomeProps): React.JSX.Element {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (shouldTakeFocus) titleRef.current?.focus()
  }, [shouldTakeFocus])

  return (
    <section className="flex flex-col items-center gap-3 text-center">
      {art}
      {kicker === null ? null : (
        <p className="font-hand text-[26px] leading-7 font-semibold text-hand">{kicker}</p>
      )}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[26px] leading-[30px] wrap-anywhere outline-none"
      >
        {title}
      </h1>
      <p className="text-[15px] leading-[22px] text-muted-foreground">{description}</p>
      <div className="mt-2 flex w-full flex-col gap-2.5">{children}</div>
    </section>
  )
}
