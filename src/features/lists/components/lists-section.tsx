import { useId } from 'react'

export const LISTS_GRID_CLASS_NAME = 'grid gap-3 lg:grid-cols-3 lg:gap-5'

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
