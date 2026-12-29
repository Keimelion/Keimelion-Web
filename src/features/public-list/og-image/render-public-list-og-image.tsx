import { ImageResponse } from 'next/og'
import type { LoadedPublicList } from '@/features/public-list/load-public-list-page'
import {
  PUBLIC_LIST_OG_IMAGE_SIZE,
  PublicListOgImage,
} from '@/features/public-list/og-image/public-list-og-image'
import { translateListKicker } from '@/features/public-list/public-list'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

export async function renderPublicListOgImage({
  list,
  occasion,
}: LoadedPublicList): Promise<ImageResponse> {
  const t = await getServerTranslate()
  return new ImageResponse(
    <PublicListOgImage
      title={list.title}
      kicker={translateListKicker({ isInspiration: list.isInspiration, occasion }, t)}
      appName={t('common.app_name')}
      paper={getOccasionPaper(occasion?.slug ?? null)}
    />,
    PUBLIC_LIST_OG_IMAGE_SIZE,
  )
}
