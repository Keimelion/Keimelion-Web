'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface ExampleListBannerProps {
  occasionTypeId: string | null
  isSignedIn: boolean
  className: string
}

export function ExampleListBanner({
  occasionTypeId,
  isSignedIn,
  className,
}: ExampleListBannerProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <aside
      className={cn(
        'flex min-w-0 items-center justify-between gap-3 rounded-[20px] bg-inverse py-3 pr-3 pl-[18px] text-on-inverse shadow-float lg:flex-col lg:items-start lg:p-[18px]',
        className,
      )}
    >
      <p className="min-w-0 text-sm leading-5 font-semibold">{t('public_list.example.banner')}</p>
      <Button asChild variant="light" size="sm" className="shrink-0 shadow-none">
        <Link href={buildStartListPath({ occasionTypeId, isSignedIn })}>
          {t('public_list.example.start_list')}
        </Link>
      </Button>
    </aside>
  )
}
