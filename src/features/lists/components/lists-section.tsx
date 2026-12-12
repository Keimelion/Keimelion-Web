import { useId } from 'react'

export const LISTS_GRID_CLASS_NAME =
  '-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-3 [&>li]:shrink-0 [&>li]:snap-start [&>li:not([data-full-row])]:w-[82%] [&>li:not([data-full-row])]:max-w-[320px] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:p-0 lg:[&>li:not([data-full-row])]:w-auto lg:[&>li:not([data-full-row])]:max-w-none'

export const FULL_ROW_ITEM_PROPS = { 'data-full-row': '' } as const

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
        <h2 id={titleId} className="text-2xl leading-7 lg:text-[26px]">
          {title}
        </h2>
        {kicker === null ? null : (
          <p className="font-hand text-[22px] leading-none font-semibold text-hand lg:text-2xl">
            {kicker}
          </p>
        )}
      </div>
      <ul className={LISTS_GRID_CLASS_NAME}>{children}</ul>
    </section>
  )
}
