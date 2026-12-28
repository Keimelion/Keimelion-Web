import { ImageResponse } from 'next/og'
import {
  PUBLIC_LIST_OG_IMAGE_SIZE,
  PublicListOgImage,
} from '@/features/public-list/og-image/public-list-og-image'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface ShareImageContext {
  params: Promise<LocaleParams>
}

export async function GET(_request: Request, { params }: ShareImageContext): Promise<Response> {
  requireLocale(await params)
  const t = await getServerTranslate()
  return new ImageResponse(
    <PublicListOgImage
      title={t('home.hero.title')}
      kicker={t('home.hero.kicker')}
      appName={t('common.app_name')}
      paper={OccasionPapers.LILAC}
    />,
    PUBLIC_LIST_OG_IMAGE_SIZE,
  )
}
