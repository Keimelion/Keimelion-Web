import Link from 'next/link'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function AffiliateNote(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <>
      {t('public_list.affiliate.note')}{' '}
      <Link href={AppPaths.AFFILIATE_LINKS} className="touch-target underline underline-offset-4">
        {t('public_list.affiliate.learn_more')}
      </Link>
    </>
  )
}
