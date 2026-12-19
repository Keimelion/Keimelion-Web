import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { HeroArt } from './hero-art'

export async function HomeHero(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="flex flex-col gap-8 pt-6 pb-14 md:pt-10 lg:items-center lg:gap-14 lg:py-24 xl:flex-row xl:items-center xl:justify-between xl:gap-[clamp(48px,6vw,120px)]">
      <div className="@container flex w-full min-w-0 flex-col gap-6.5 lg:items-center lg:text-center xl:flex-[1_1_500px] xl:items-start xl:text-left">
        <h1 className="flex flex-col gap-1.5">
          <span className="origin-left -rotate-2 font-hand text-[length:clamp(22px,3.2vw,42px)] leading-[1.05] font-semibold tracking-normal wrap-break-word text-hand lg:origin-center xl:origin-left">
            {t('home.hero.kicker')}
          </span>
          <span className="max-w-[7em] text-[length:clamp(52px,14cqi,96px)] leading-[0.95] tracking-[-0.04em] text-balance wrap-break-word lg:mx-auto xl:mx-0">
            {t('home.hero.title')}
          </span>
        </h1>
        <p className="max-w-[500px] text-base leading-[1.6] text-pretty text-muted-foreground lg:text-lg">
          {t('home.hero.lead')}
        </p>
        <Button asChild className="w-fit">
          <Link href={buildStartListPath({ occasionTypeId: null, isSignedIn: false })}>
            {t('common.nav.create_my_list')}
          </Link>
        </Button>
        <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5 text-sm text-muted-foreground lg:justify-center xl:justify-start">
          <span className="font-display text-lg leading-none font-extrabold tracking-[-0.05em] text-ink">
            {t('home.hero.name_mark')}
          </span>
          <span>{t('home.hero.name_note')}</span>
        </p>
      </div>
      <HeroArt />
    </section>
  )
}
