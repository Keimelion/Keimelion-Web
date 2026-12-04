import Link from 'next/link'
import { ChevronLeftIcon } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ProfileSubpageProps {
  title: string
  kicker: string | null
  children: React.ReactNode
}

export async function ProfileSubpage({
  title,
  kicker,
  children,
}: ProfileSubpageProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="mx-auto flex w-full flex-col gap-5 py-4 lg:max-w-form lg:py-10">
      <Link
        href={AppPaths.PROFILE}
        className="touch-target -ml-2 inline-flex w-fit items-center gap-1 rounded-pill py-1.5 pr-3 pl-1 text-sm font-bold text-ink transition-press outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <ChevronLeftIcon className="size-[22px]" />
        {t('profile.title')}
      </Link>
      <div className="flex flex-col">
        {kicker === null ? null : (
          <p className="font-hand text-[24px] leading-6 font-semibold text-hand">{kicker}</p>
        )}
        <h1 className="text-[30px] leading-[34px]">{title}</h1>
      </div>
      {children}
    </section>
  )
}
