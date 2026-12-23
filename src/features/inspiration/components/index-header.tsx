import Link from 'next/link'
import { OpenGiftArt } from '@/features/inspiration/components/open-gift-art'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface IndexHeaderProps {
  isSignedIn: boolean
}

export async function IndexHeader({ isSignedIn }: IndexHeaderProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <header className="flex items-center justify-between gap-10 pt-2 pb-2 lg:pt-9 lg:pb-4">
      <div className="flex max-w-[660px] min-w-0 flex-col gap-2 lg:gap-3">
        <p className="font-hand text-2xl leading-6 font-semibold text-hand lg:text-kicker">
          {t('inspiration.index.kicker')}
        </p>
        <h1 className="text-[34px] leading-9 text-balance lg:text-[62px] lg:leading-[64px]">
          {t('inspiration.index.title')}
        </h1>
        <p className="text-[15px] leading-[22px] text-muted-foreground lg:text-lg lg:leading-7">
          {t('inspiration.index.intro')}
        </p>
        <p className="text-[15px] text-muted-foreground">
          {t('inspiration.index.decided')}{' '}
          <Link
            href={buildStartListPath({ occasionTypeId: null, isSignedIn })}
            className="touch-target rounded-sm font-bold text-brand underline underline-offset-4 outline-none focus-ring"
          >
            {t('inspiration.index.blank_page')}
          </Link>
        </p>
      </div>
      <OpenGiftArt className="hidden h-auto w-[430px] shrink-0 overflow-visible xl:block" />
    </header>
  )
}
