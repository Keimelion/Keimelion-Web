'use client'

import { useId } from 'react'

interface ListsSectionProps {
  title: string
  kicker: string | null
  children: React.ReactNode
}

export function ListsSection({ title, kicker, children }: ListsSectionProps): React.JSX.Element {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 lg:gap-4">
      <div className="flex items-baseline gap-2.5">
        <h2 id={titleId} className="text-2xl leading-7">
          {title}
        </h2>
        {kicker === null ? null : (
          <p className="font-hand text-[22px] leading-none font-semibold text-hand">{kicker}</p>
        )}
      </div>
      <ul className="grid gap-3 lg:grid-cols-4 lg:gap-5">{children}</ul>
    </section>
  )
}
