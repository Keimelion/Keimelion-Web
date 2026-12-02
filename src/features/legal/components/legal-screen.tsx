import Link from 'next/link'
import { ChevronLeftIcon } from '@/components/icons'
import { LegalContact } from '@/features/legal/components/legal-contact'
import { LegalIndex } from '@/features/legal/components/legal-index'
import { LegalNav } from '@/features/legal/components/legal-nav'
import { LegalPageChips } from '@/features/legal/components/legal-page-chips'
import { LegalSection } from '@/features/legal/components/legal-section'
import { LEGAL_PAGES } from '@/features/legal/legal-pages'
import type { LegalPage } from '@/features/legal/legal-pages'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

interface LegalScreenProps {
  currentPage: LegalPage | null
}

export async function LegalScreen({ currentPage }: LegalScreenProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const isIndex = currentPage === null
  return (
    <div className="flex flex-col gap-3.5 py-4 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:py-8">
      <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
        {isIndex ? null : <BackToIndexLink label={t('legal.title')} />}
        <LegalHeading title={t('legal.title')} kicker={isIndex ? t('legal.index_kicker') : null} />
        <LegalNav currentPage={currentPage} trailing={<LegalContact className="mt-4" />} />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        {isIndex ? <LegalIndex /> : <LegalPageChips currentPage={currentPage} />}
        {LEGAL_PAGES.map((page) => (
          <LegalSection key={page} page={page} isShownOnMobile={page === currentPage} />
        ))}
        <LegalContact className="lg:hidden" />
      </div>
    </div>
  )
}

interface LegalHeadingProps {
  title: string
  kicker: string | null
}

function LegalHeading({ title, kicker }: LegalHeadingProps): React.JSX.Element {
  return (
    <div className={cn('flex flex-col', kicker === null && 'sr-only lg:not-sr-only')}>
      {kicker === null ? null : (
        <p className="font-hand text-2xl leading-6 font-semibold text-hand lg:hidden">{kicker}</p>
      )}
      <h1 className="text-[30px] leading-[34px] lg:text-[34px] lg:leading-[38px]">{title}</h1>
    </div>
  )
}

interface BackToIndexLinkProps {
  label: string
}

function BackToIndexLink({ label }: BackToIndexLinkProps): React.JSX.Element {
  return (
    <Link
      href={AppPaths.LEGAL}
      className="touch-target -ml-2 inline-flex w-fit items-center gap-1 rounded-pill py-1.5 pr-3 pl-1 text-sm font-bold text-ink transition-press outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:hidden"
    >
      <ChevronLeftIcon className="size-[22px]" />
      {label}
    </Link>
  )
}
