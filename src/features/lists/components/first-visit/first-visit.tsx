'use client'

import Link from 'next/link'
import { useId } from 'react'
import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { FirstVisitFlip } from './first-visit-flip'

interface FirstVisitProps {
  userName: string | null
}

export function FirstVisit({ userName }: FirstVisitProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col items-center gap-3 py-8 text-center lg:py-12"
    >
      <FirstVisitFlip />
      <p className="mt-5 font-hand text-kicker text-hand">
        {userName === null
          ? t('lists.first_visit.greeting_anonymous')
          : t('lists.first_visit.greeting', { name: userName })}
      </p>
      <h2 id={titleId} className="text-[26px] leading-[30px] lg:text-display-m">
        {t('lists.first_visit.title')}
      </h2>
      <Button asChild className="mt-3">
        <Link href={AppPaths.NEW_LIST}>
          <PlusIcon />
          {t('lists.first_visit.create')}
        </Link>
      </Button>
      <p className="mt-3 max-w-xs text-sm text-muted-foreground">
        {translateRich('lists.first_visit.shared_hint', {
          strong: (chunks) => <strong className="font-bold text-ink">{chunks}</strong>,
        })}
      </p>
    </section>
  )
}
