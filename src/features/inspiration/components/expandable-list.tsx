'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export const INITIAL_LIST_COUNT = 9

interface ExpandableListProps {
  count: number
  children: React.ReactNode
}

export function ExpandableList({ count, children }: ExpandableListProps): React.JSX.Element {
  const t = useTranslate()
  const [isExpanded, setIsExpanded] = useState(count <= INITIAL_LIST_COUNT)
  return (
    <>
      <ul
        className={cn(
          'grid min-w-0 gap-3.5 md:grid-cols-2 lg:grid-cols-3 lg:gap-[18px]',
          !isExpanded && '[&>li:nth-child(n+10)]:hidden',
        )}
      >
        {children}
      </ul>
      {isExpanded ? null : (
        <Button
          variant="ghost"
          className="self-center"
          onClick={() => {
            setIsExpanded(true)
          }}
        >
          {t('inspiration.occasion.show_others', { count: count - INITIAL_LIST_COUNT })}
        </Button>
      )}
    </>
  )
}
