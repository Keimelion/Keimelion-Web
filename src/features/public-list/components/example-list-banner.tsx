'use client'

import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface ExampleListBannerProps {
  isStarting: boolean
  onStart: () => void
  className: string
}

export function ExampleListBanner({
  isStarting,
  onStart,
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
      <Button
        variant="light"
        size="sm"
        className="shrink-0 shadow-none"
        isLoading={isStarting}
        onClick={onStart}
      >
        {t('public_list.example.use_as_start')}
      </Button>
    </aside>
  )
}
