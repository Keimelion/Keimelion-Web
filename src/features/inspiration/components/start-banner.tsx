import Link from 'next/link'
import { FlowerShape } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

const TITLE_ID = 'inspiration-start'

interface StartBannerProps {
  title: string
  occasionTypeId: string | null
  isSignedIn: boolean
}

export async function StartBanner({
  title,
  occasionTypeId,
  isSignedIn,
}: StartBannerProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section
      aria-labelledby={TITLE_ID}
      className={cn(
        'relative bg-brand py-10 text-on-brand shadow-[0_0_0_100vmax_var(--brand)] [clip-path:inset(0_-100vmax)] lg:-mb-12 lg:py-12',
        isSignedIn ? '-mb-8' : '-mb-12',
      )}
    >
      <div className="relative flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-hand text-2xl leading-7 font-semibold text-paper-rose dark:text-on-brand">
            {t('inspiration.cta.kicker')}
          </p>
          <h2
            id={TITLE_ID}
            className="text-[28px] leading-8 text-balance lg:text-[42px] lg:leading-[46px]"
          >
            {title}
          </h2>
          <p className="text-base leading-6">{t('inspiration.cta.text')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-8">
          <FlowerShape
            aria-hidden="true"
            className="size-14 text-paper-rose max-lg:absolute max-lg:-top-6 max-lg:right-0 lg:size-28 dark:text-brand-deep"
          />
          <Button asChild variant="light" className="shrink-0 shadow-none">
            <Link href={buildStartListPath({ occasionTypeId, isSignedIn })}>
              {t('inspiration.cta.create')}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
