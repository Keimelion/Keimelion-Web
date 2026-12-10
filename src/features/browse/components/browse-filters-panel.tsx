'use client'

import { useId, useState } from 'react'
import { ChevronDownIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface BrowseFiltersPanelProps {
  activeCount: number
  categories: React.ReactNode
  children: React.ReactNode
}

export function BrowseFiltersPanel({
  activeCount,
  categories,
  children,
}: BrowseFiltersPanelProps): React.JSX.Element {
  const t = useTranslate()
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(activeCount > 0)
  return (
    <section aria-label={t('browse.filters.title')} className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="min-w-0 flex-1">{categories}</div>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="shrink-0"
          onClick={() => {
            setIsOpen(!isOpen)
          }}
        >
          {activeCount === 0
            ? t('browse.filters.title')
            : t('browse.filters.title_active', { count: activeCount })}
          <ChevronDownIcon className={cn('transition-transform', isOpen && 'rotate-180')} />
        </Button>
      </div>
      {isOpen ? (
        <div id={panelId} className="rounded-card bg-raised p-4 shadow-card">
          {children}
        </div>
      ) : null}
    </section>
  )
}
