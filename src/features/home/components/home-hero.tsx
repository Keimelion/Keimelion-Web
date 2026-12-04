import Link from 'next/link'
import { ExtensionIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { HeroArt } from './hero-art'

export async function HomeHero(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="grid items-center gap-1.5 pt-1 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-10 lg:pt-6">
      <div className="flex flex-col gap-2.5 lg:gap-3.5">
        <h1 className="flex flex-col gap-2.5 lg:gap-3.5">
          <span className="origin-left -rotate-2 font-hand text-[26px] leading-[26px] font-semibold tracking-normal text-hand lg:text-[34px] lg:leading-[34px]">
            {t('home.hero.kicker')}
          </span>
          <span className="text-[46px] leading-[44px] lg:text-[88px] lg:leading-[84px]">
            {t('home.hero.title_line_one')}
            <br />
            {t('home.hero.title_line_two')}
          </span>
        </h1>
        <p className="max-w-[520px] text-[15px] leading-[22px] text-muted-foreground lg:mt-1 lg:mb-2 lg:text-lg lg:leading-7">
          {t('home.hero.lead')}
        </p>
        <div className="flex gap-3">
          <Button asChild>
            <Link href={AppPaths.SIGNUP}>{t('common.nav.create_my_list')}</Link>
          </Button>
          <Button asChild variant="ghost" className="hidden lg:inline-flex">
            <Link href={AppPaths.EXTENSION}>
              <ExtensionIcon />
              {t('home.hero.extension')}
            </Link>
          </Button>
        </div>
      </div>
      <div className="flex justify-center pt-1.5 lg:pt-0">
        <HeroArt />
      </div>
    </section>
  )
}
