import Link from 'next/link'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function AffiliateNote(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <p className="mx-auto mt-10 max-w-form text-center text-[13px] leading-5 text-muted-foreground lg:mt-14">
      {t('public_list.affiliate.note')}{' '}
      <Link
        href={AppPaths.AFFILIATE_LINKS}
        className="touch-target font-semibold text-ink underline underline-offset-4"
      >
        {t('public_list.affiliate.learn_more')}
      </Link>
    </p>
  )
}
