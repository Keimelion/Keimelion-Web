import Link from 'next/link'
import { AppLink } from '@/components/shared/app-link'
import { Button } from '@/components/ui/button'
import { CoverGift } from '@/features/inspiration/components/cover-gift'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface InspirationEmptyStateProps {
  title: string
  description: string
  occasionTypeId: string | null
  isSignedIn: boolean
  hasIndexLink: boolean
}

export async function InspirationEmptyState({
  title,
  description,
  occasionTypeId,
  isSignedIn,
  hasIndexLink,
}: InspirationEmptyStateProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="flex min-w-0 flex-col items-center gap-3 rounded-[28px] border-2 border-dashed border-rule-strong/50 px-5 py-8 text-center lg:py-14">
      <span aria-hidden="true" className="flex items-end gap-2 pb-1">
        <CoverGift coverPaper={OccasionPapers.SKY} className="size-16 -rotate-6" />
        <CoverGift coverPaper={OccasionPapers.MUSTARD} className="size-12 rotate-8" />
      </span>
      <p className="font-hand text-2xl leading-6 font-semibold text-hand">
        {t('inspiration.empty.kicker')}
      </p>
      <h2 className="text-2xl leading-7 text-balance lg:text-display-m">{title}</h2>
      <p className="max-w-lg text-[15px] leading-[22px] text-muted-foreground lg:text-base">
        {description}
      </p>
      <div className="flex w-full flex-col gap-2.5 pt-1.5 sm:w-auto sm:flex-row">
        <Button asChild>
          <Link href={buildStartListPath({ occasionTypeId, isSignedIn })}>
            {t('inspiration.empty.create')}
          </Link>
        </Button>
        {hasIndexLink ? (
          <Button asChild variant="ghost">
            <AppLink href={AppPaths.INSPIRATION}>{t('inspiration.empty.all_occasions')}</AppLink>
          </Button>
        ) : null}
      </div>
    </section>
  )
}
