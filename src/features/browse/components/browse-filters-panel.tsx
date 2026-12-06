import { useId } from 'react'
import { useTranslate } from '@/lib/i18n/use-translate'

interface BrowseFiltersPanelProps {
  children: React.ReactNode
}

export function BrowseFiltersPanel({ children }: BrowseFiltersPanelProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:gap-4 lg:self-start lg:rounded-card lg:bg-raised lg:p-5 lg:shadow-card"
    >
      <h2
        id={titleId}
        className="sr-only font-sans text-base font-bold tracking-normal lg:not-sr-only"
      >
        {t('browse.filters.title')}
      </h2>
      {children}
    </section>
  )
}
